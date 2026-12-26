import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  XCircle,
  Lock,
  Plus,
  Trash2,
  FlaskConical,
  ChevronUp,
  AlertCircle,
  Clock,
} from 'lucide-react';
import type {
  Question,
  TestCase,
  TestExecutionResult,
} from '../../shared/types';

export interface TestsPaneProps {
  question: Question;
  customTests: TestCase[];
  results: TestExecutionResult[] | null;
  onAddCustomTest: (test: TestCase) => void;
  onRemoveCustomTest: (testId: string) => void;
}

function formatJson(val: unknown): string {
  try {
    return JSON.stringify(val, null, 2);
  } catch {
    return String(val);
  }
}

export const TestsPane: React.FC<TestsPaneProps> = ({
  question,
  customTests,
  results,
  onAddCustomTest,
  onRemoveCustomTest,
}) => {
  const allTests: (TestCase & { isCustom?: boolean })[] = [
    ...question.testCases,
    ...customTests.map((t) => ({ ...t, isCustom: true })),
  ];

  const [selectedTestId, setSelectedTestId] = useState<string>(allTests[0]?.id ?? '');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newInputJson, setNewInputJson] = useState('');
  const [newExpectedJson, setNewExpectedJson] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const firstId = question.testCases[0]?.id ?? customTests[0]?.id ?? '';
    setSelectedTestId(firstId);
    setShowAddForm(false);
    setFormError(null);

    const templateObj: Record<string, unknown> = {};
    for (const param of question.parameterNames) {
      templateObj[param] =
        question.testCases[0]?.input?.[param] !== undefined
          ? question.testCases[0].input[param]
          : null;
    }
    setNewInputJson(JSON.stringify(templateObj, null, 2));
    setNewExpectedJson(
      question.testCases[0]?.expected !== undefined
        ? JSON.stringify(question.testCases[0].expected)
        : 'null'
    );
    setNewName(`Custom Test ${customTests.length + 1}`);
  }, [question.id]);

  const resultMap = new Map<string, TestExecutionResult>();
  if (results) {
    for (const r of results) {
      resultMap.set(r.testId, r);
    }
  }

  const selectedTest =
    allTests.find((t) => t.id === selectedTestId) ?? allTests[0] ?? null;
  const selectedResult = selectedTest ? resultMap.get(selectedTest.id) : undefined;

  const passedCount = results ? results.filter((r) => r.passed).length : 0;

  const handleCreateCustomTest = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    let parsedInput: unknown;
    try {
      parsedInput = JSON.parse(newInputJson);
    } catch (err) {
      setFormError(`Invalid JSON in Input: ${(err as Error).message}`);
      return;
    }

    if (typeof parsedInput !== 'object' || parsedInput === null || Array.isArray(parsedInput)) {
      setFormError('Input must be a JSON object mapping parameter names to values.');
      return;
    }

    let parsedExpected: unknown;
    try {
      parsedExpected = JSON.parse(newExpectedJson);
    } catch (err) {
      setFormError(`Invalid JSON in Expected Output: ${(err as Error).message}`);
      return;
    }

    const created: TestCase = {
      id: `custom-${Date.now()}`,
      name: newName.trim() || `Custom Test ${customTests.length + 1}`,
      input: parsedInput as Record<string, unknown>,
      expected: parsedExpected,
      isHidden: false,
    };

    onAddCustomTest(created);
    setSelectedTestId(created.id);
    setShowAddForm(false);
    setNewName(`Custom Test ${customTests.length + 2}`);
  };

  return (
    <div className="flex flex-col h-full bg-white text-slate-900 overflow-hidden">
      {/* Header Bar */}
      <div className="flex items-center justify-between px-3 py-2 bg-slate-50 border-b border-slate-200 shrink-0">
        <div className="flex items-center gap-2">
          <FlaskConical className="w-3.5 h-3.5 text-blue-700" />
          <span className="text-xs font-semibold text-slate-900">Test Cases</span>
          <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-mono tabular-nums text-slate-600">
            {allTests.length}
          </span>
          {results && (
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold tabular-nums border ${
                passedCount === results.length
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}
            >
              {passedCount}/{results.length} Passed
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-white hover:bg-slate-50 text-blue-700 border border-slate-200 hover:border-blue-300 transition-colors cursor-pointer"
        >
          {showAddForm ? (
            <>
              <ChevronUp className="w-3 h-3" />
              <span>Close Form</span>
            </>
          ) : (
            <>
              <Plus className="w-3 h-3" />
              <span>Add Custom Test</span>
            </>
          )}
        </button>
      </div>

      {/* Collapsible Add Custom Test Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateCustomTest}
          className="p-3.5 bg-slate-50 border-b border-slate-200 space-y-2.5 shrink-0 overflow-y-auto max-h-64"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900">New Custom Test Case</span>
            <span className="text-[10px] text-slate-500 font-mono">
              Params: {question.parameterNames.join(', ')}
            </span>
          </div>

          {formError && (
            <div className="flex items-start gap-1.5 p-2.5 rounded-md bg-rose-50 border border-rose-200 text-[11px] text-rose-800">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-600" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">Test Name</label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Edge Case: Empty Array"
              className="w-full px-2.5 py-1.5 rounded-md bg-white border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Input JSON Object
              </label>
              <textarea
                rows={3}
                value={newInputJson}
                onChange={(e) => setNewInputJson(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-md bg-white border border-slate-200 font-mono text-[11px] text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20"
                spellCheck={false}
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Expected Output (JSON)
              </label>
              <textarea
                rows={3}
                value={newExpectedJson}
                onChange={(e) => setNewExpectedJson(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-md bg-white border border-slate-200 font-mono text-[11px] text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20"
                spellCheck={false}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-2.5 py-1 rounded-md text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3 py-1 rounded-md text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white transition-colors cursor-pointer"
            >
              Save Test Case
            </button>
          </div>
        </form>
      )}

      {/* Test Case Tabs + Details */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Horizontal Pill Selector */}
        <div className="flex items-center gap-1.5 px-3 py-2 bg-slate-50/60 border-b border-slate-200 overflow-x-auto no-scrollbar shrink-0">
          {allTests.map((tc, idx) => {
            const res = resultMap.get(tc.id);
            const active = selectedTest?.id === tc.id;
            return (
              <div key={tc.id} className="flex items-center shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedTestId(tc.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-50 border-blue-300 text-blue-900 font-semibold'
                      : 'bg-white border-slate-200 text-slate-700 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {res ? (
                    res.passed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-rose-600" />
                    )
                  ) : tc.isHidden ? (
                    <Lock className="w-3 h-3 text-slate-400" />
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                  )}
                  <span>{tc.name || `Case ${idx + 1}`}</span>
                  {tc.isCustom && (
                    <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                      Custom
                    </span>
                  )}
                </button>
                {tc.isCustom && (
                  <button
                    type="button"
                    onClick={() => {
                      onRemoveCustomTest(tc.id);
                      if (selectedTestId === tc.id) {
                        setSelectedTestId(question.testCases[0]?.id ?? '');
                      }
                    }}
                    className="ml-0.5 p-1 rounded text-slate-400 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                    title="Remove custom test"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Selected Test Details */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
          {!selectedTest ? (
            <div className="text-xs text-slate-500 text-center py-6">
              No test cases defined.
            </div>
          ) : selectedTest.isHidden && !selectedResult ? (
            <div className="flex flex-col items-center justify-center py-8 px-4 rounded-lg bg-slate-50 border border-slate-200 text-center gap-2">
              <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center">
                <Lock className="w-4 h-4 text-slate-500" />
              </div>
              <p className="text-xs font-semibold text-slate-900">{selectedTest.name}</p>
              <p className="text-xs text-slate-600 max-w-sm">
                This is a hidden evaluation test case. Click{' '}
                <span className="text-blue-700 font-semibold">Submit</span> to run your
                solution against all hidden tests.
              </p>
            </div>
          ) : (
            <>
              {/* Status bar if executed */}
              {selectedResult && (
                <div
                  className={`flex items-center justify-between px-3.5 py-2 rounded-lg border text-xs ${
                    selectedResult.passed
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  <span className="flex items-center gap-1.5 font-semibold">
                    {selectedResult.passed ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Passed
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-rose-600" />
                        Failed
                      </>
                    )}
                    {selectedTest.isHidden && (
                      <span className="ml-1 px-1.5 py-0.5 rounded bg-white/80 border border-slate-200 text-[10px] font-normal text-slate-600">
                        Hidden Test
                      </span>
                    )}
                  </span>
                  <span className="flex items-center gap-1 font-mono tabular-nums text-[11px] text-slate-600">
                    <Clock className="w-3 h-3" />
                    {selectedResult.durationMs} ms
                  </span>
                </div>
              )}

              {/* Input */}
              <div className="rounded-lg bg-slate-50 border border-slate-200 overflow-hidden">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100/70 border-b border-slate-200 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                  Input
                </div>
                <pre className="p-3 text-xs font-mono text-slate-800 overflow-x-auto leading-relaxed">
                  {formatJson(selectedResult ? selectedResult.input : selectedTest.input)}
                </pre>
              </div>

              {/* Expected vs Actual */}
              <div
                className={`grid gap-3 ${
                  selectedResult ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
                }`}
              >
                <div className="rounded-lg bg-slate-50 border border-slate-200 overflow-hidden">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100/70 border-b border-slate-200 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                    Expected Output
                  </div>
                  <pre className="p-3 text-xs font-mono text-slate-800 overflow-x-auto leading-relaxed">
                    {formatJson(
                      selectedResult ? selectedResult.expected : selectedTest.expected
                    )}
                  </pre>
                </div>

                {selectedResult && (
                  <div
                    className={`rounded-lg bg-slate-50 border overflow-hidden ${
                      selectedResult.passed ? 'border-emerald-200' : 'border-rose-200'
                    }`}
                  >
                    <div
                      className={`flex items-center gap-2 px-3 py-1.5 border-b text-[10px] font-semibold uppercase tracking-wider ${
                        selectedResult.passed
                          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-800'
                          : 'bg-rose-50/70 border-rose-200 text-rose-800'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          selectedResult.passed ? 'bg-emerald-600' : 'bg-rose-600'
                        }`}
                      />
                      Actual Output
                    </div>
                    <pre
                      className={`p-3 text-xs font-mono overflow-x-auto leading-relaxed ${
                        selectedResult.passed ? 'text-emerald-900' : 'text-rose-900'
                      }`}
                    >
                      {selectedResult.error
                        ? `Error: ${selectedResult.error}`
                        : formatJson(selectedResult.actual)}
                    </pre>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
