import { execFile } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type {
  LanguageId,
  Question,
  RunCodeResponse,
  TestCase,
  TestExecutionResult,
} from '../src/shared/types.ts';

const EXECUTION_TIMEOUT_MS = 3000;
const MAX_BUFFER_BYTES = 4 * 1024 * 1024;

interface RawTestRunItem {
  testId: string;
  actual: unknown;
  actualUndefined?: boolean;
  logs: string[];
  error?: string;
  durationMs: number;
}

interface RawRunnerPayload {
  compileError?: string;
  results: RawTestRunItem[];
}

interface ExecResult {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  timedOut: boolean;
}

const LANGUAGE_LABELS: Record<LanguageId, string> = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  python: 'Python',
  go: 'Go',
  java: 'Java',
  cpp: 'C++',
};

function runProcess(
  command: string,
  args: string[],
  cwd: string,
): Promise<ExecResult> {
  return new Promise((resolve) => {
    execFile(
      command,
      args,
      {
        cwd,
        timeout: EXECUTION_TIMEOUT_MS,
        maxBuffer: MAX_BUFFER_BYTES,
        killSignal: 'SIGKILL',
        env: {
          PATH: process.env.PATH ?? '/usr/local/bin:/usr/bin:/bin',
          NODE_ENV: 'production',
          PYTHONUNBUFFERED: '1',
        },
      },
      (error, stdout, stderr) => {
        if (!error) {
          resolve({ stdout, stderr, exitCode: 0, timedOut: false });
          return;
        }
        const execErr = error as NodeJS.ErrnoException & {
          killed?: boolean;
          signal?: NodeJS.Signals | null;
          code?: string | number;
        };
        const timedOut =
          Boolean(execErr.killed) ||
          execErr.signal === 'SIGKILL' ||
          execErr.code === 'ETIMEDOUT';
        const exitCode = typeof execErr.code === 'number' ? execErr.code : 1;
        resolve({
          stdout: stdout ?? '',
          stderr: stderr || execErr.message || '',
          exitCode,
          timedOut,
        });
      },
    );
  });
}

function canonicalStringify(value: unknown): string {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (typeof value === 'number') {
    if (Object.is(value, -0)) return '0';
    return Number.isFinite(value) ? JSON.stringify(value) : String(value);
  }
  if (typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalStringify(item)).join(',')}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return `{${keys
    .map((k) => `${JSON.stringify(k)}:${canonicalStringify(obj[k])}`)
    .join(',')}}`;
}

export function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a === 'number' && typeof b === 'number') {
    if (Number.isNaN(a) && Number.isNaN(b)) return true;
    return a === b;
  }
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') {
    return false;
  }
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
      return false;
    }
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }
  const objA = a as Record<string, unknown>;
  const objB = b as Record<string, unknown>;
  const keysA = Object.keys(objA);
  const keysB = Object.keys(objB);
  if (keysA.length !== keysB.length) return false;
  for (const key of keysA) {
    if (!Object.prototype.hasOwnProperty.call(objB, key)) return false;
    if (!deepEqual(objA[key], objB[key])) return false;
  }
  return true;
}

function normalizeByComparator(
  value: unknown,
  comparator: Question['orderComparator'],
): unknown {
  if (!Array.isArray(value)) return value;
  if (comparator === 'unordered_array') {
    return [...value].sort((x, y) =>
      canonicalStringify(x).localeCompare(canonicalStringify(y)),
    );
  }
  if (comparator === 'unordered_nested_array') {
    const innerSorted = value.map((item) =>
      Array.isArray(item)
        ? [...item].sort((x, y) =>
            canonicalStringify(x).localeCompare(canonicalStringify(y)),
          )
        : item,
    );
    return innerSorted.sort((x, y) =>
      canonicalStringify(x).localeCompare(canonicalStringify(y)),
    );
  }
  return value;
}

export function compareOutput(
  actual: unknown,
  expected: unknown,
  comparator: Question['orderComparator'] = 'exact',
  actualUndefined = false,
): boolean {
  if (actualUndefined) {
    return expected === undefined;
  }
  if (comparator === 'exact' || !comparator) {
    return deepEqual(actual, expected);
  }
  if (!Array.isArray(actual) || !Array.isArray(expected)) {
    return deepEqual(actual, expected);
  }
  if (actual.length !== expected.length) {
    return false;
  }
  return deepEqual(
    normalizeByComparator(actual, comparator),
    normalizeByComparator(expected, comparator),
  );
}

function buildJsTsSource(
  userCode: string,
  functionName: string,
  testsFilePath: string,
  sentinel: string,
): string {
  return `${userCode}

// --- AlgoForge Test Harness ---
;(async () => {
  const __af_fs = await import('node:fs');
  const __af_util = await import('node:util');
  const __af_perf = await import('node:perf_hooks');
  const __af_rawWrite = process.stdout.write.bind(process.stdout);
  const __af_sentinel = ${JSON.stringify(sentinel)};

  const __af_payload = JSON.parse(__af_fs.readFileSync(${JSON.stringify(testsFilePath)}, 'utf8'));
  const __af_tests = __af_payload.tests;
  const __af_paramNames = __af_payload.parameterNames;

  let __af_fn;
  try {
    __af_fn = typeof ${functionName} === 'function' ? ${functionName} : undefined;
  } catch {
    __af_fn = undefined;
  }

  if (typeof __af_fn !== 'function') {
    const __af_out = {
      compileError: 'Function "${functionName}" was not found. Please make sure your solution defines function ${functionName}(...).',
      results: [],
    };
    __af_rawWrite('\\n' + __af_sentinel + JSON.stringify(__af_out) + '\\n');
    return;
  }

  const __af_origLog = console.log;
  const __af_origWarn = console.warn;
  const __af_origInfo = console.info;
  const __af_origError = console.error;

  const __af_safeClone = (val) => {
    try {
      return structuredClone(val);
    } catch {
      return val === undefined ? undefined : JSON.parse(JSON.stringify(val));
    }
  };

  const __af_sanitize = (val, seen = new WeakSet()) => {
    if (val === undefined) return null;
    if (val === null || typeof val === 'boolean' || typeof val === 'string') return val;
    if (typeof val === 'number') return Number.isFinite(val) ? val : String(val);
    if (typeof val === 'bigint') return val.toString();
    if (typeof val === 'function') return '[Function]';
    if (typeof val === 'object') {
      if (seen.has(val)) return '[Circular]';
      seen.add(val);
      if (val instanceof Set) return Array.from(val).map((v) => __af_sanitize(v, seen));
      if (val instanceof Map) {
        const obj = {};
        for (const [k, v] of val.entries()) obj[String(k)] = __af_sanitize(v, seen);
        return obj;
      }
      if (Array.isArray(val)) return val.map((v) => __af_sanitize(v, seen));
      const out = {};
      for (const key of Object.keys(val)) {
        out[key] = __af_sanitize(val[key], seen);
      }
      return out;
    }
    return String(val);
  };

  const __af_results = [];
  for (const __af_test of __af_tests) {
    const __af_logs = [];
    const __af_capture = (...args) => {
      __af_logs.push(args.map((a) => (typeof a === 'string' ? a : __af_util.inspect(a, { depth: 4, colors: false }))).join(' '));
    };
    console.log = __af_capture;
    console.warn = __af_capture;
    console.info = __af_capture;
    console.error = __af_capture;

    const __af_args = __af_paramNames.map((p) => __af_safeClone(__af_test.input?.[p]));
    const __af_start = __af_perf.performance.now();
    let __af_actual = undefined;
    let __af_error = undefined;

    try {
      let __af_res = __af_fn(...__af_args);
      if (__af_res && typeof __af_res.then === 'function') {
        __af_res = await __af_res;
      }
      __af_actual = __af_res;
    } catch (err) {
      __af_error = err && typeof err === 'object' && 'message' in err ? String(err.message) : String(err);
    }

    const __af_duration = Math.round((__af_perf.performance.now() - __af_start) * 100) / 100;

    console.log = __af_origLog;
    console.warn = __af_origWarn;
    console.info = __af_origInfo;
    console.error = __af_origError;

    __af_results.push({
      testId: __af_test.id,
      actual: __af_sanitize(__af_actual),
      actualUndefined: __af_actual === undefined,
      logs: __af_logs,
      error: __af_error,
      durationMs: __af_duration,
    });
  }

  __af_rawWrite('\\n' + __af_sentinel + JSON.stringify({ results: __af_results }) + '\\n');
})();
`;
}

function buildPythonHarness(
  functionName: string,
  testsFilePath: string,
  sentinel: string,
): string {
  return `import contextlib
import copy
import io
import json
import sys
import time
import traceback

SENTINEL = ${JSON.stringify(sentinel)}
TESTS_PATH = ${JSON.stringify(testsFilePath)}
FUNC_NAME = ${JSON.stringify(functionName)}


def sanitize(val, seen=None):
    if seen is None:
        seen = set()
    if val is None or isinstance(val, (bool, str)):
        return val
    if isinstance(val, int):
        return val
    if isinstance(val, float):
        if val != val or val == float('inf') or val == float('-inf'):
            return str(val)
        return val
    obj_id = id(val)
    if obj_id in seen:
        return "[Circular]"
    if isinstance(val, (list, tuple, set)):
        seen.add(obj_id)
        res = [sanitize(v, seen) for v in val]
        seen.discard(obj_id)
        return res
    if isinstance(val, dict):
        seen.add(obj_id)
        res = {str(k): sanitize(v, seen) for k, v in val.items()}
        seen.discard(obj_id)
        return res
    return str(val)


def emit(payload):
    sys.__stdout__.write("\\n" + SENTINEL + json.dumps(payload) + "\\n")
    sys.__stdout__.flush()


def main():
    with open(TESTS_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    tests = data["tests"]
    param_names = data["parameterNames"]

    try:
        import user_solution
    except Exception:
        emit({"compileError": traceback.format_exc(), "results": []})
        return

    fn = getattr(user_solution, FUNC_NAME, None)
    if not callable(fn):
        sol_cls = getattr(user_solution, "Solution", None)
        if sol_cls is not None:
            try:
                inst = sol_cls()
                cand = getattr(inst, FUNC_NAME, None)
                if callable(cand):
                    fn = cand
            except Exception:
                pass

    if not callable(fn):
        emit({
            "compileError": f'Function "{FUNC_NAME}" was not found. Please define def {FUNC_NAME}(...).',
            "results": [],
        })
        return

    results = []
    for test in tests:
        buf = io.StringIO()
        inp = test.get("input") or {}
        args = [copy.deepcopy(inp.get(p)) for p in param_names]
        start = time.perf_counter()
        actual = None
        err_msg = None
        try:
            with contextlib.redirect_stdout(buf), contextlib.redirect_stderr(buf):
                actual = fn(*args)
        except Exception as exc:
            err_msg = f"{type(exc).__name__}: {exc}"
        duration_ms = round((time.perf_counter() - start) * 1000, 2)
        raw_logs = buf.getvalue()
        logs = [line for line in raw_logs.splitlines()] if raw_logs else []
        results.append({
            "testId": test["id"],
            "actual": sanitize(actual),
            "actualUndefined": False,
            "logs": logs,
            "error": err_msg,
            "durationMs": duration_ms,
        })

    emit({"results": results})


if __name__ == "__main__":
    main()
`;
}

function cleanErrorPaths(text: string, tmpDir: string): string {
  return text.split(tmpDir).join('<solution>').trim();
}

function parseRunnerOutput(
  stdout: string,
  sentinel: string,
): { payload: RawRunnerPayload | null; preSentinelOutput: string } {
  const idx = stdout.lastIndexOf(sentinel);
  if (idx === -1) {
    return { payload: null, preSentinelOutput: stdout.trim() };
  }
  const preSentinelOutput = stdout.slice(0, idx).trim();
  const jsonPart = stdout.slice(idx + sentinel.length).trim();
  const firstLine = jsonPart.split('\n')[0] ?? jsonPart;
  try {
    const parsed = JSON.parse(firstLine) as RawRunnerPayload;
    return { payload: parsed, preSentinelOutput };
  } catch {
    return { payload: null, preSentinelOutput: stdout.trim() };
  }
}

export async function executeCode(
  question: Question,
  language: LanguageId,
  code: string,
  tests: TestCase[],
): Promise<RunCodeResponse> {
  if (language === 'go' || language === 'java' || language === 'cpp') {
    const label = LANGUAGE_LABELS[language];
    const message = `Live code execution is currently enabled for JavaScript, TypeScript, and Python. ${label} is supported for editing, syntax highlighting, and reference solutions — switch to JavaScript, TypeScript, or Python to run tests live.`;
    return {
      passedAll: false,
      passedCount: 0,
      totalCount: tests.length,
      totalDurationMs: 0,
      results: [],
      compileError: message,
      rawOutput: message,
    };
  }

  const fnNameRegex =
    language === 'python'
      ? /^[A-Za-z_][A-Za-z0-9_]*$/
      : /^[A-Za-z_$][A-Za-z0-9_$]*$/;
  if (!fnNameRegex.test(question.functionName)) {
    const msg = `Invalid function name "${question.functionName}" for ${LANGUAGE_LABELS[language]}.`;
    return {
      passedAll: false,
      passedCount: 0,
      totalCount: tests.length,
      totalDurationMs: 0,
      results: [],
      compileError: msg,
      rawOutput: msg,
    };
  }

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'algoforge-'));
  const sentinel = `__ALGOFORGE_RESULT_${crypto.randomBytes(8).toString('hex')}__`;

  try {
    const testsFilePath = path.join(tmpDir, 'tests.json');
    await fs.writeFile(
      testsFilePath,
      JSON.stringify({
        parameterNames: question.parameterNames,
        tests: tests.map((t) => ({ id: t.id, input: t.input })),
      }),
      'utf8',
    );

    let execRes: ExecResult;

    if (language === 'javascript') {
      const solutionPath = path.join(tmpDir, 'solution.mjs');
      await fs.writeFile(
        solutionPath,
        buildJsTsSource(code, question.functionName, testsFilePath, sentinel),
        'utf8',
      );
      execRes = await runProcess('node', ['--no-warnings', solutionPath], tmpDir);
    } else if (language === 'typescript') {
      const solutionPath = path.join(tmpDir, 'solution.mts');
      await fs.writeFile(
        solutionPath,
        buildJsTsSource(code, question.functionName, testsFilePath, sentinel),
        'utf8',
      );
      execRes = await runProcess(
        'node',
        ['--no-warnings', '--experimental-strip-types', solutionPath],
        tmpDir,
      );
      if (
        !execRes.timedOut &&
        execRes.exitCode !== 0 &&
        execRes.stderr.includes('ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX')
      ) {
        execRes = await runProcess('npx', ['--no-install', 'tsx', solutionPath], tmpDir);
      }
    } else {
      const userSolPath = path.join(tmpDir, 'user_solution.py');
      const harnessPath = path.join(tmpDir, 'harness.py');
      await fs.writeFile(userSolPath, code, 'utf8');
      await fs.writeFile(
        harnessPath,
        buildPythonHarness(question.functionName, testsFilePath, sentinel),
        'utf8',
      );
      execRes = await runProcess('python3', [harnessPath], tmpDir);
    }

    if (execRes.timedOut) {
      const msg = `Time Limit Exceeded (${EXECUTION_TIMEOUT_MS}ms). Check for infinite loops or high time complexity.`;
      return {
        passedAll: false,
        passedCount: 0,
        totalCount: tests.length,
        totalDurationMs: EXECUTION_TIMEOUT_MS,
        results: [],
        compileError: msg,
        rawOutput: msg,
      };
    }

    const { payload, preSentinelOutput } = parseRunnerOutput(execRes.stdout, sentinel);

    if (!payload) {
      const errText = cleanErrorPaths(
        execRes.stderr || preSentinelOutput || 'Execution failed without output.',
        tmpDir,
      );
      return {
        passedAll: false,
        passedCount: 0,
        totalCount: tests.length,
        totalDurationMs: 0,
        results: [],
        compileError: errText,
        rawOutput: errText,
      };
    }

    if (payload.compileError) {
      const cleaned = cleanErrorPaths(payload.compileError, tmpDir);
      return {
        passedAll: false,
        passedCount: 0,
        totalCount: tests.length,
        totalDurationMs: 0,
        results: [],
        compileError: cleaned,
        rawOutput: cleaned,
      };
    }

    const rawById = new Map<string, RawTestRunItem>();
    for (const item of payload.results) {
      rawById.set(item.testId, item);
    }

    const results: TestExecutionResult[] = [];
    const rawLogLines: string[] = [];
    if (preSentinelOutput) {
      rawLogLines.push(preSentinelOutput);
    }

    let passedCount = 0;
    let totalDurationMs = 0;

    for (const test of tests) {
      const raw = rawById.get(test.id);
      const durationMs = raw?.durationMs ?? 0;
      totalDurationMs += durationMs;
      const logs = raw?.logs ?? [];
      const error = raw?.error ? cleanErrorPaths(raw.error, tmpDir) : undefined;
      const passed =
        !error &&
        raw !== undefined &&
        compareOutput(
          raw.actual,
          test.expected,
          question.orderComparator,
          Boolean(raw.actualUndefined),
        );

      if (passed) {
        passedCount++;
      }

      if (logs.length > 0) {
        rawLogLines.push(`[${test.name}]`);
        rawLogLines.push(...logs);
      }
      if (error) {
        rawLogLines.push(`[${test.name}] Error: ${error}`);
      }

      results.push({
        testId: test.id,
        name: test.name,
        passed,
        input: test.input,
        expected: test.expected,
        actual: raw ? raw.actual : null,
        logs,
        error,
        durationMs,
        isHidden: test.isHidden,
      });
    }

    totalDurationMs = Math.round(totalDurationMs * 100) / 100;
    const passedAll = tests.length > 0 && passedCount === tests.length;

    return {
      passedAll,
      passedCount,
      totalCount: tests.length,
      totalDurationMs,
      results,
      rawOutput: rawLogLines.join('\n'),
    };
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}
