import React, { useState } from 'react';
import {
  Terminal,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  ChevronDown,
  ChevronRight,
  Copy,
  Check,
  Loader2,
  Lock,
} from 'lucide-react';
import type { RunCodeResponse, TestExecutionResult } from '../../shared/types';

export interface OutputPaneProps {
  response: RunCodeResponse | null;
  isRunning: boolean;
  runningMode: 'run' | 'submit' | null;
}

type OutputTab = 'results' | 'raw';

function formatVal(val: unknown): string {
  if (val === undefined) return 'undefined';
  try {
    return JSON.stringify(val);
  } catch {
    return String(val);
  }
}

export const OutputPane: React.FC<OutputPaneProps> = ({
  response,
  isRunning,
  runningMode,
}) => {
  const [activeTab, setActiveTab] = useState<OutputTab>('results');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [copiedRaw, setCopiedRaw] = useState(false);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyRaw = async () => {
    if (!response) return;
    const text = response.compileError
      ? `${response.compileError}\n\n${response.rawOutput}`
      : response.rawOutput;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedRaw(true);
      setTimeout(() => setCopiedRaw(false), 1500);
    } catch {
      // ignore
    }
  };

  const renderResultCard = (res: TestExecutionResult) => {
    const defaultOpen = !res.passed || res.logs.length > 0 || Boolean(res.error);
    const isOpen = expandedIds[res.testId] !== undefined ? expandedIds[res.testId] : defaultOpen;

    return (
      <div
        key={res.testId}
        className={`rounded-lg border overflow-hidden transition-colors bg-white ${
          res.passed
            ? 'border-emerald-200 hover:border-emerald-300'
            : 'border-rose-200 hover:border-rose-300'
        }`}
      >
        <button
          type="button"
          onClick={() => toggleExpand(res.testId)}
          className="w-full flex items-center justify-between px-3.5 py-2.5 text-left hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2 min-w-0">
            {isOpen ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            )}
            {res.passed ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span className="text-xs font-medium text-slate-900 truncate">{res.name}</span>
            {res.isHidden && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-[10px] text-slate-600">
                <Lock className="w-2.5 h-2.5" />
                Hidden
              </span>
            )}
            {res.logs.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-[10px] text-blue-800 font-mono tabular-nums">
                {res.logs.length} log{res.logs.length > 1 ? 's' : ''}
              </span>
            )}
          </div>
          <span className="text-[11px] font-mono tabular-nums text-slate-500 shrink-0 ml-2">
            {res.durationMs} ms
          </span>
        </button>

        {isOpen && (
          <div className="px-3.5 pb-3.5 pt-2.5 border-t border-slate-100 bg-slate-50/50 space-y-2.5 text-xs">
            {/* Expected / Actual */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[11px]">
              <div className="rounded-md bg-white border border-slate-200 px-2.5 py-2">
                <div className="text-[10px] font-sans font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Expected
                </div>
                <div className="text-emerald-800 break-all">{formatVal(res.expected)}</div>
              </div>
              <div
                className={`rounded-md bg-white border px-2.5 py-2 ${
                  res.passed ? 'border-emerald-200' : 'border-rose-200'
                }`}
              >
                <div className="text-[10px] font-sans font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Actual
                </div>
                <div
                  className={`break-all ${
                    res.passed ? 'text-emerald-800' : 'text-rose-800'
                  }`}
                >
                  {formatVal(res.actual)}
                </div>
              </div>
            </div>

            {/* Per-test Console Logs */}
            {res.logs.length > 0 && (
              <div className="rounded-md bg-white border border-blue-200 overflow-hidden">
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-blue-50 border-b border-blue-200 text-[10px] font-semibold uppercase tracking-wider text-blue-800">
                  <Terminal className="w-3 h-3" />
                  Console Output
                </div>
                <pre className="p-2.5 font-mono text-[11px] text-slate-800 whitespace-pre-wrap break-words leading-relaxed">
                  {res.logs.join('\n')}
                </pre>
              </div>
            )}

            {/* Error Stack Trace */}
            {res.error && (
              <div className="rounded-md bg-rose-50/50 border border-rose-200 overflow-hidden">
                <div className="px-2.5 py-1.5 bg-rose-100/70 border-b border-rose-200 text-[10px] font-semibold uppercase tracking-wider text-rose-800">
                  Error Trace
                </div>
                <pre className="p-2.5 font-mono text-[11px] text-rose-900 whitespace-pre-wrap break-words leading-relaxed">
                  {res.error}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-white text-slate-900 overflow-hidden">
      {/* Header Tabs */}
      <div className="flex items-center justify-between bg-slate-50 border-b border-slate-200 px-2.5 py-1.5 shrink-0">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('results')}
            className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'results'
                ? 'bg-white text-slate-900 border border-slate-200 shadow-xs font-semibold'
                : 'border border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <CheckCircle2
              className={`w-3.5 h-3.5 ${
                activeTab === 'results' ? 'text-blue-700' : 'text-slate-400'
              }`}
            />
            <span>Test Results</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('raw')}
            className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'raw'
                ? 'bg-white text-slate-900 border border-slate-200 shadow-xs font-semibold'
                : 'border border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Terminal
              className={`w-3.5 h-3.5 ${
                activeTab === 'raw' ? 'text-blue-700' : 'text-slate-400'
              }`}
            />
            <span>Raw Output</span>
          </button>
        </div>

        {activeTab === 'raw' && response && (
          <button
            type="button"
            onClick={handleCopyRaw}
            className="flex items-center gap-1 px-2 py-1 rounded text-[11px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {copiedRaw ? (
              <>
                <Check className="w-3 h-3 text-emerald-600" />
                <span className="text-emerald-700">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-3.5">
        {isRunning ? (
          <div className="flex flex-col items-center justify-center h-full gap-2.5 text-slate-600">
            <Loader2 className="w-6 h-6 animate-spin text-blue-700" />
            <p className="text-xs font-medium">
              {runningMode === 'submit'
                ? 'Submitting against all test cases...'
                : 'Running sample and custom tests...'}
            </p>
          </div>
        ) : !response ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4 gap-2.5 text-slate-500">
            <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center">
              <Terminal className="w-5 h-5 text-slate-400" />
            </div>
            <p className="text-xs font-medium text-slate-700">No execution output yet</p>
            <p className="text-[11px] text-slate-500 max-w-xs">
              Click <span className="text-slate-800 font-semibold">Run</span> (or press{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[10px] text-slate-700">
                Ctrl/Cmd+Enter
              </kbd>
              ) to execute your solution.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Summary Banner */}
            {response.compileError ? (
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span className="text-xs font-semibold">Compile / Runtime Error</span>
                </div>
                <span className="flex items-center gap-1 font-mono tabular-nums text-[11px] text-amber-800">
                  <Clock className="w-3 h-3" />
                  {response.totalDurationMs} ms
                </span>
              </div>
            ) : response.passedAll ? (
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-xs font-semibold">
                    All {response.passedCount}/{response.totalCount} Test Cases Passed
                  </span>
                </div>
                <span className="flex items-center gap-1 font-mono tabular-nums text-[11px] text-emerald-800">
                  <Clock className="w-3 h-3" />
                  {response.totalDurationMs} ms
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-900">
                <div className="flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span className="text-xs font-semibold">
                    {response.passedCount}/{response.totalCount} Test Cases Passed
                  </span>
                </div>
                <span className="flex items-center gap-1 font-mono tabular-nums text-[11px] text-rose-800">
                  <Clock className="w-3 h-3" />
                  {response.totalDurationMs} ms
                </span>
              </div>
            )}

            {activeTab === 'results' ? (
              <div className="space-y-2.5">
                {response.compileError && (
                  <div className="rounded-lg bg-amber-50/50 border border-amber-200 overflow-hidden">
                    <div className="px-3 py-1.5 bg-amber-100/70 border-b border-amber-200 text-[10px] font-semibold uppercase tracking-wider text-amber-900">
                      Error Details
                    </div>
                    <pre className="p-3 font-mono text-xs text-amber-950 whitespace-pre-wrap break-words leading-relaxed">
                      {response.compileError}
                    </pre>
                  </div>
                )}

                {response.results.map((res) => renderResultCard(res))}
              </div>
            ) : (
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5">
                <pre className="font-mono text-xs text-slate-800 whitespace-pre-wrap break-words leading-relaxed">
                  {response.compileError
                    ? `${response.compileError}\n\n${response.rawOutput || ''}`.trim()
                    : response.rawOutput || '(No raw output captured)'}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
