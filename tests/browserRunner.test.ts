import { afterEach, describe, expect, it, vi } from 'vitest';
import { runCodeInBrowser } from '../src/lib/browserRunner';
import type { Question } from '../src/shared/types';

const sampleQuestion: Question = {
  id: 'q-browser',
  slug: 'q-browser',
  title: 'Double Array',
  difficulty: 'Easy',
  category: 'Arrays',
  functionName: 'doubleNums',
  parameterNames: ['nums'],
  prompt: 'Return each number doubled.',
  sampleInput: 'nums = [1, 2]',
  sampleOutput: '[2, 4]',
  constraints: [],
  hints: [],
  optimalComplexity: { time: 'O(n)', space: 'O(n)' },
  starterCode: {},
  solutions: [],
  walkthrough: { conceptualOverview: [], codeWalkthrough: [], keyTakeaways: [] },
  testCases: [
    { id: 't1', name: 'Sample', input: { nums: [1, 2] }, expected: [2, 4] },
    { id: 't2', name: 'Hidden', input: { nums: [3] }, expected: [6], isHidden: true },
  ],
};

class MockWorker {
  onmessage: ((e: MessageEvent) => void) | null = null;
  onerror: ((e: ErrorEvent) => void) | null = null;
  static nextBehavior: 'pass' | 'compileError' | 'runtimeError' | 'workerError' | 'timeout' = 'pass';

  postMessage(payload: { tests: Array<{ id: string; name: string; input: Record<string, unknown>; expected: unknown; isHidden?: boolean }> }) {
    if (MockWorker.nextBehavior === 'timeout') {
      return;
    }
    queueMicrotask(() => {
      if (MockWorker.nextBehavior === 'workerError') {
        this.onerror?.({ message: 'worker crashed' } as ErrorEvent);
        return;
      }
      if (MockWorker.nextBehavior === 'compileError') {
        this.onmessage?.({
          data: { compileError: 'SyntaxError: bad code', results: [] },
        } as MessageEvent);
        return;
      }
      const results = payload.tests.map((tc) => ({
        testId: tc.id,
        name: tc.name,
        input: tc.input,
        expected: tc.expected,
        actual: MockWorker.nextBehavior === 'pass' ? tc.expected : [999],
        logs: ['debug line'],
        error: MockWorker.nextBehavior === 'runtimeError' ? 'TypeError: fail' : undefined,
        durationMs: 1,
        isHidden: tc.isHidden,
      }));
      this.onmessage?.({ data: { results } } as MessageEvent);
    });
  }

  terminate() {}
}

describe('src/lib/browserRunner', () => {
  const origCreate = URL.createObjectURL;
  const origRevoke = URL.revokeObjectURL;

  afterEach(() => {
    URL.createObjectURL = origCreate;
    URL.revokeObjectURL = origRevoke;
    vi.unstubAllGlobals();
    vi.useRealTimers();
    MockWorker.nextBehavior = 'pass';
  });

  it('rejects non-executable languages with a clear message', async () => {
    const res = await runCodeInBrowser(
      { questionId: sampleQuestion.id, language: 'go', code: 'package main', mode: 'run' },
      sampleQuestion,
    );
    expect(res.passedAll).toBe(false);
    expect(res.compileError).toContain('GO');
  });

  it('catches TypeScript syntax errors before launching worker', async () => {
    const res = await runCodeInBrowser(
      { questionId: sampleQuestion.id, language: 'typescript', code: 'function broken( {', mode: 'run' },
      sampleQuestion,
    );
    expect(res.passedAll).toBe(false);
    expect(res.compileError).toContain('TypeScript syntax error');
  });

  it('executes JavaScript, TypeScript, and Python in mock Worker for run and submit modes', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:mock-worker');
    URL.revokeObjectURL = vi.fn();
    vi.stubGlobal('Worker', MockWorker);

    const jsRun = await runCodeInBrowser(
      { questionId: sampleQuestion.id, language: 'javascript', code: 'function doubleNums(nums) { return nums; }', mode: 'run' },
      sampleQuestion,
    );
    expect(jsRun.passedAll).toBe(true);
    expect(jsRun.totalCount).toBe(1); // excludes hidden test in run mode
    expect(jsRun.rawOutput).toContain('[PASS]');

    const tsSubmit = await runCodeInBrowser(
      { questionId: sampleQuestion.id, language: 'typescript', code: 'function doubleNums(nums: number[]): number[] { return nums; }', mode: 'submit' },
      sampleQuestion,
    );
    expect(tsSubmit.passedAll).toBe(true);
    expect(tsSubmit.totalCount).toBe(2); // includes hidden test in submit mode

    const pyRun = await runCodeInBrowser(
      { questionId: sampleQuestion.id, language: 'python', code: 'def doubleNums(nums): return nums', mode: 'run' },
      sampleQuestion,
    );
    expect(pyRun.passedAll).toBe(true);
  });

  it('handles unordered_array, unordered_nested_array, compileError, runtimeError, workerError, and timeout', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:mock-worker');
    URL.revokeObjectURL = vi.fn();
    vi.stubGlobal('Worker', MockWorker);

    const unorderedQ: Question = { ...sampleQuestion, orderComparator: 'unordered_array' };
    const uRes = await runCodeInBrowser(
      { questionId: unorderedQ.id, language: 'javascript', code: 'function doubleNums(n){return n;}', mode: 'run' },
      unorderedQ,
    );
    expect(uRes.passedAll).toBe(true);

    const nestedQ: Question = {
      ...sampleQuestion,
      orderComparator: 'unordered_nested_array',
      testCases: [{ id: 'n1', name: 'Nested', input: { nums: [[2, 1]] }, expected: [[1, 2]] }],
    };
    const nRes = await runCodeInBrowser(
      { questionId: nestedQ.id, language: 'javascript', code: 'function doubleNums(n){return n;}', mode: 'run' },
      nestedQ,
    );
    expect(nRes.passedAll).toBe(true);

    MockWorker.nextBehavior = 'compileError';
    const cRes = await runCodeInBrowser(
      { questionId: sampleQuestion.id, language: 'javascript', code: 'bad', mode: 'run' },
      sampleQuestion,
    );
    expect(cRes.compileError).toContain('SyntaxError');

    MockWorker.nextBehavior = 'runtimeError';
    const rRes = await runCodeInBrowser(
      { questionId: sampleQuestion.id, language: 'javascript', code: 'bad', mode: 'run' },
      sampleQuestion,
    );
    expect(rRes.passedAll).toBe(false);
    expect(rRes.rawOutput).toContain('[FAIL]');

    MockWorker.nextBehavior = 'workerError';
    const wRes = await runCodeInBrowser(
      { questionId: sampleQuestion.id, language: 'javascript', code: 'bad', mode: 'run' },
      sampleQuestion,
    );
    expect(wRes.compileError).toContain('worker crashed');

    vi.useFakeTimers();
    MockWorker.nextBehavior = 'timeout';
    const tPromise = runCodeInBrowser(
      { questionId: sampleQuestion.id, language: 'javascript', code: 'while(true){}', mode: 'run' },
      sampleQuestion,
    );
    vi.advanceTimersByTime(3100);
    const tRes = await tPromise;
    expect(tRes.compileError).toContain('timed out');
  });
});
