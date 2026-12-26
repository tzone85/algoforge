import { transform } from 'sucrase';
import type {
  Question,
  RunCodeRequest,
  RunCodeResponse,
  TestCase,
  TestExecutionResult,
} from '../shared/types';

function canonicalize(
  value: unknown,
  comparator: Question['orderComparator'],
): unknown {
  if (comparator === 'unordered_array' && Array.isArray(value)) {
    return [...value]
      .map((item) => canonicalize(item, 'exact'))
      .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  }
  if (comparator === 'unordered_nested_array' && Array.isArray(value)) {
    return [...value]
      .map((item) =>
        Array.isArray(item)
          ? [...item].sort((a, b) =>
              JSON.stringify(a).localeCompare(JSON.stringify(b)),
            )
          : item,
      )
      .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  }
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const sorted: Record<string, unknown> = {};
    for (const k of Object.keys(value as Record<string, unknown>).sort()) {
      sorted[k] = canonicalize(
        (value as Record<string, unknown>)[k],
        'exact',
      );
    }
    return sorted;
  }
  return value;
}

function deepEqual(
  actual: unknown,
  expected: unknown,
  comparator: Question['orderComparator'] = 'exact',
): boolean {
  try {
    return (
      JSON.stringify(canonicalize(actual, comparator)) ===
      JSON.stringify(canonicalize(expected, comparator))
    );
  } catch {
    return false;
  }
}

function buildJsWorkerScript(): string {
  return `
self.onmessage = function(e) {
  const { code, functionName, parameterNames, tests } = e.data;
  const formatVal = (v) => {
    if (typeof v === 'string') return v;
    try { return JSON.stringify(v); } catch { return String(v); }
  };

  let targetFn;
  try {
    const factory = new Function(
      'console',
      code + '\\n; return (typeof ' + functionName + ' === "function" ? ' + functionName + ' : undefined);'
    );
    const noopConsole = { log: () => {}, warn: () => {}, error: () => {}, info: () => {} };
    targetFn = factory(noopConsole);
  } catch (err) {
    self.postMessage({
      compileError: err && err.stack ? String(err.stack) : String(err),
      results: []
    });
    return;
  }

  if (typeof targetFn !== 'function') {
    self.postMessage({
      compileError: 'Function "' + functionName + '" was not defined. Make sure your code declares function ' + functionName + '(...).',
      results: []
    });
    return;
  }

  const results = [];
  for (const tc of tests) {
    const logs = [];
    const testConsole = {
      log: (...args) => logs.push(args.map(formatVal).join(' ')),
      warn: (...args) => logs.push('[warn] ' + args.map(formatVal).join(' ')),
      error: (...args) => logs.push('[error] ' + args.map(formatVal).join(' ')),
      info: (...args) => logs.push(args.map(formatVal).join(' ')),
    };

    let actual = undefined;
    let error = undefined;
    const start = performance.now();
    try {
      const factory = new Function(
        'console',
        code + '\\n; return ' + functionName + ';'
      );
      const fn = factory(testConsole);
      const clonedArgs = parameterNames.map((p) => {
        const val = tc.input[p];
        return val === undefined ? undefined : JSON.parse(JSON.stringify(val));
      });
      actual = fn(...clonedArgs);
    } catch (err) {
      error = err && err.stack ? String(err.stack) : String(err);
    }
    const durationMs = Math.max(0, Math.round((performance.now() - start) * 100) / 100);
    results.push({
      testId: tc.id,
      name: tc.name,
      input: tc.input,
      expected: tc.expected,
      actual,
      logs,
      error,
      durationMs,
      isHidden: tc.isHidden
    });
  }

  self.postMessage({ results });
};
`;
}

function buildPythonWorkerScript(): string {
  return `
let pyodideReadyPromise = null;

async function getPyodide() {
  if (!pyodideReadyPromise) {
    importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.5/full/pyodide.js');
    pyodideReadyPromise = loadPyodide({
      indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/'
    });
  }
  return pyodideReadyPromise;
}

self.onmessage = async function(e) {
  const { code, functionName, parameterNames, tests } = e.data;
  try {
    const pyodide = await getPyodide();
    pyodide.globals.set('__user_code__', code);
    pyodide.globals.set('__fn_name__', functionName);
    pyodide.globals.set('__param_names__', pyodide.toPy(parameterNames));
    pyodide.globals.set('__tests_json__', JSON.stringify(tests));

    const pyHarness = \`
import json, time, io, copy, traceback, contextlib

def __run_all__():
    ns = {}
    try:
        exec(__user_code__, ns)
    except Exception:
        return json.dumps({"compileError": traceback.format_exc(), "results": []})

    fn = ns.get(__fn_name__)
    if not callable(fn):
        return json.dumps({
            "compileError": f'Function "{__fn_name__}" was not defined. Make sure your code defines def {__fn_name__}(...):',
            "results": []
        })

    tests = json.loads(__tests_json__)
    param_names = list(__param_names__)
    results = []
    for tc in tests:
        buf = io.StringIO()
        actual = None
        err = None
        t0 = time.perf_counter()
        try:
            args = [copy.deepcopy(tc["input"].get(p)) for p in param_names]
            with contextlib.redirect_stdout(buf):
                actual = fn(*args)
        except Exception:
            err = traceback.format_exc()
        dt = round((time.perf_counter() - t0) * 1000, 2)
        logs = [line for line in buf.getvalue().splitlines()] if buf.getvalue() else []
        results.append({
            "testId": tc["id"],
            "name": tc["name"],
            "input": tc["input"],
            "expected": tc["expected"],
            "actual": actual,
            "logs": logs,
            "error": err,
            "durationMs": dt,
            "isHidden": tc.get("isHidden", False)
        })
    return json.dumps({"results": results}, default=str)

__run_all__()
\`;
    const outJson = await pyodide.runPythonAsync(pyHarness);
    self.postMessage(JSON.parse(outJson));
  } catch (err) {
    self.postMessage({
      compileError: err && err.message ? String(err.message) : String(err),
      results: []
    });
  }
};
`;
}

let cachedPythonWorker: Worker | null = null;

function executeInWorker(
  workerScript: string,
  payload: {
    code: string;
    functionName: string;
    parameterNames: string[];
    tests: TestCase[];
  },
  timeoutMs: number,
  reusePythonWorker = false,
): Promise<{
  compileError?: string;
  results: Array<Omit<TestExecutionResult, 'passed'>>;
}> {
  return new Promise((resolve) => {
    let worker: Worker;
    let blobUrl: string | null = null;

    if (reusePythonWorker && cachedPythonWorker) {
      worker = cachedPythonWorker;
    } else {
      const blob = new Blob([workerScript], { type: 'application/javascript' });
      blobUrl = URL.createObjectURL(blob);
      worker = new Worker(blobUrl);
      if (reusePythonWorker) {
        cachedPythonWorker = worker;
      }
    }

    let settled = false;
    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      worker.terminate();
      if (reusePythonWorker) {
        cachedPythonWorker = null;
      }
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      resolve({
        compileError: `Execution timed out after ${timeoutMs}ms (possible infinite loop).`,
        results: [],
      });
    }, timeoutMs);

    worker.onmessage = (e) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      if (!reusePythonWorker) {
        worker.terminate();
        if (blobUrl) URL.revokeObjectURL(blobUrl);
      }
      resolve(e.data);
    };

    worker.onerror = (err) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      worker.terminate();
      if (reusePythonWorker) {
        cachedPythonWorker = null;
      }
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      resolve({
        compileError: err.message || 'Runtime error in execution worker.',
        results: [],
      });
    };

    worker.postMessage(payload);
  });
}

export async function runCodeInBrowser(
  req: RunCodeRequest,
  question: Question,
): Promise<RunCodeResponse> {
  if (
    req.language !== 'javascript' &&
    req.language !== 'typescript' &&
    req.language !== 'python'
  ) {
    const label = req.language.toUpperCase();
    return {
      passedAll: false,
      passedCount: 0,
      totalCount: 0,
      totalDurationMs: 0,
      results: [],
      compileError: `Live execution for ${label} is not enabled in the browser runner. Switch to JavaScript, TypeScript, or Python to run tests live; ${label} is supported for editing and viewing reference solutions.`,
      rawOutput: `${label} live execution is unavailable. Use JavaScript, TypeScript, or Python to run tests.`,
    };
  }

  const baseTests =
    req.mode === 'submit'
      ? question.testCases
      : question.testCases.filter((tc) => !tc.isHidden);
  const testsToRun: TestCase[] = [...baseTests, ...(req.customTests ?? [])];

  let executableCode = req.code;
  if (req.language === 'typescript') {
    try {
      executableCode = transform(req.code, {
        transforms: ['typescript'],
      }).code;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        passedAll: false,
        passedCount: 0,
        totalCount: testsToRun.length,
        totalDurationMs: 0,
        results: [],
        compileError: `TypeScript syntax error: ${msg}`,
        rawOutput: `TypeScript syntax error:\n${msg}`,
      };
    }
  }

  const startAll = performance.now();
  const workerOutput =
    req.language === 'python'
      ? await executeInWorker(
          buildPythonWorkerScript(),
          {
            code: executableCode,
            functionName: question.functionName,
            parameterNames: question.parameterNames,
            tests: testsToRun,
          },
          20000,
          true,
        )
      : await executeInWorker(
          buildJsWorkerScript(),
          {
            code: executableCode,
            functionName: question.functionName,
            parameterNames: question.parameterNames,
            tests: testsToRun,
          },
          3000,
          false,
        );

  const totalDurationMs = Math.max(
    1,
    Math.round((performance.now() - startAll) * 100) / 100,
  );

  if (workerOutput.compileError) {
    return {
      passedAll: false,
      passedCount: 0,
      totalCount: testsToRun.length,
      totalDurationMs,
      results: [],
      compileError: workerOutput.compileError,
      rawOutput: workerOutput.compileError,
    };
  }

  const comparator = question.orderComparator ?? 'exact';
  const results: TestExecutionResult[] = workerOutput.results.map((r) => ({
    ...r,
    passed: !r.error && deepEqual(r.actual, r.expected, comparator),
  }));

  const passedCount = results.filter((r) => r.passed).length;
  const passedAll = results.length > 0 && passedCount === results.length;

  const rawLines = results.map((r) => {
    const status = r.passed ? 'PASS' : 'FAIL';
    const logBlock =
      r.logs.length > 0 ? `\n  logs:\n    ${r.logs.join('\n    ')}` : '';
    const errBlock = r.error ? `\n  error: ${r.error}` : '';
    return `[${status}] ${r.name} (${r.durationMs}ms)${logBlock}${errBlock}`;
  });

  return {
    passedAll,
    passedCount,
    totalCount: results.length,
    totalDurationMs,
    results,
    rawOutput: rawLines.join('\n'),
  };
}
