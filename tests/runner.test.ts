// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { deepEqual, executeCode } from '../server/runner';
import { BUILTIN_QUESTIONS } from '../src/data/questions';
import type { Question } from '../src/shared/types';

const simpleQuestion: Question = {
  id: 'test-add',
  slug: 'test-add',
  title: 'Add Numbers',
  difficulty: 'Easy',
  category: 'Arrays',
  functionName: 'addPair',
  parameterNames: ['a', 'b'],
  prompt: 'Return a + b.',
  sampleInput: 'a = 1, b = 2',
  sampleOutput: '3',
  constraints: [],
  hints: [],
  optimalComplexity: { time: 'O(1)', space: 'O(1)' },
  starterCode: {},
  solutions: [],
  walkthrough: { conceptualOverview: [], codeWalkthrough: [], keyTakeaways: [] },
  testCases: [
    { id: 't1', name: 'Positive', input: { a: 2, b: 3 }, expected: 5 },
    { id: 't2', name: 'Negative', input: { a: -1, b: 1 }, expected: 0 },
  ],
};

describe('server/runner', () => {
  it('evaluates deepEqual across primitives, NaN, arrays, and nested objects', () => {
    expect(deepEqual(1, 1)).toBe(true);
    expect(deepEqual(NaN, NaN)).toBe(true);
    expect(deepEqual(1, 2)).toBe(false);
    expect(deepEqual(null, {})).toBe(false);
    expect(deepEqual([1, [2, 3]], [1, [2, 3]])).toBe(true);
    expect(deepEqual([1, 2], [1, 2, 3])).toBe(false);
    expect(deepEqual([1, 2], [1, 3])).toBe(false);
    expect(deepEqual({ a: 1, b: 2 }, { b: 2, a: 1 })).toBe(true);
    expect(deepEqual({ a: 1 }, { a: 1, b: 2 })).toBe(false);
    expect(deepEqual({ a: 1 }, { b: 1 })).toBe(false);
    expect(deepEqual({ a: 1 }, { a: 2 })).toBe(false);
  });

  it('executes JavaScript with logs, runtime errors, and syntax errors', async () => {
    const pass = await executeCode(
      simpleQuestion,
      'javascript',
      'function addPair(a, b) { console.log("sum", a + b); return a + b; }',
      simpleQuestion.testCases,
    );
    expect(pass.passedAll).toBe(true);
    expect(pass.passedCount).toBe(2);
    expect(pass.results[0].logs).toContain('sum 5');

    const fail = await executeCode(
      simpleQuestion,
      'javascript',
      'function addPair(a, b) { return a - b; }',
      simpleQuestion.testCases,
    );
    expect(fail.passedAll).toBe(false);
    expect(fail.passedCount).toBe(0);

    const runtimeErr = await executeCode(
      simpleQuestion,
      'javascript',
      'function addPair() { throw new Error("boom"); }',
      simpleQuestion.testCases,
    );
    expect(runtimeErr.passedAll).toBe(false);
    expect(runtimeErr.results[0].error).toContain('boom');

    const syntaxErr = await executeCode(
      simpleQuestion,
      'javascript',
      'function addPair( { broken',
      simpleQuestion.testCases,
    );
    expect(syntaxErr.passedAll).toBe(false);
    expect(syntaxErr.compileError).toBeTruthy();

    const missingFn = await executeCode(
      simpleQuestion,
      'javascript',
      'function otherName() { return 1; }',
      simpleQuestion.testCases,
    );
    expect(missingFn.compileError).toBeTruthy();
  });

  it('executes TypeScript code cleanly', async () => {
    const res = await executeCode(
      simpleQuestion,
      'typescript',
      'function addPair(a: number, b: number): number { return a + b; }',
      simpleQuestion.testCases,
    );
    expect(res.passedAll).toBe(true);
    expect(res.passedCount).toBe(2);
  });

  it('executes Python code including logs, errors, and syntax errors', async () => {
    const pass = await executeCode(
      simpleQuestion,
      'python',
      'def addPair(a, b):\n    print("py", a + b)\n    return a + b\n',
      simpleQuestion.testCases,
    );
    expect(pass.passedAll).toBe(true);
    expect(pass.results[0].logs).toContain('py 5');

    const syntaxErr = await executeCode(
      simpleQuestion,
      'python',
      'def addPair(a, b:\n  return a + b',
      simpleQuestion.testCases,
    );
    expect(syntaxErr.compileError).toBeTruthy();

    const runtimeErr = await executeCode(
      simpleQuestion,
      'python',
      'def addPair(a, b):\n    raise ValueError("py-boom")\n',
      simpleQuestion.testCases,
    );
    expect(runtimeErr.passedAll).toBe(false);
    expect(runtimeErr.results[0].error).toContain('py-boom');
  });

  it('handles unordered_array and unordered_nested_array comparators', async () => {
    const unorderedQ: Question = {
      ...simpleQuestion,
      functionName: 'getItems',
      parameterNames: ['items'],
      orderComparator: 'unordered_array',
      testCases: [{ id: 'u1', name: 'Unordered', input: { items: [3, 1, 2] }, expected: [1, 2, 3] }],
    };
    const r1 = await executeCode(
      unorderedQ,
      'javascript',
      'function getItems(items) { return [2, 3, 1]; }',
      unorderedQ.testCases,
    );
    expect(r1.passedAll).toBe(true);

    const nestedQ: Question = {
      ...simpleQuestion,
      functionName: 'getGroups',
      parameterNames: ['groups'],
      orderComparator: 'unordered_nested_array',
      testCases: [
        { id: 'n1', name: 'Nested', input: { groups: [[2, 1], [4, 3]] }, expected: [[3, 4], [1, 2]] },
      ],
    };
    const r2 = await executeCode(
      nestedQ,
      'javascript',
      'function getGroups(groups) { return [[1, 2], [4, 3]]; }',
      nestedQ.testCases,
    );
    expect(r2.passedAll).toBe(true);
  });

  it('returns helpful guidance for non-executable languages (go, java, cpp)', async () => {
    for (const lang of ['go', 'java', 'cpp'] as const) {
      const res = await executeCode(simpleQuestion, lang, '// code', simpleQuestion.testCases);
      expect(res.passedAll).toBe(false);
      expect(res.compileError).toMatch(/JavaScript|TypeScript|Python/i);
    }
  });

  it('verifies builtin question reference solution executes cleanly', async () => {
    const q = BUILTIN_QUESTIONS[0];
    const jsSol = q.solutions[0].code.javascript!;
    const res = await executeCode(q, 'javascript', jsSol, q.testCases);
    expect(res.passedAll).toBe(true);
    expect(res.passedCount).toBe(q.testCases.length);
  });
});
