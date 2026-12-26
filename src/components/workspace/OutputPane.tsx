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
        className={`rounded-lg border overflow-hidden ${
          res.passed
            ? 'bg-[#001528]/80 border-emerald-500/25'
            : 'bg-[#001528]/90 border-rose-500/35'
        }`}
      >
        <button
          type="button"
          onClick={() => toggleExpand(res.testId)}
          className="w-full flex items-center justify-between px-3 py-2 text-left hover:bg-[#15314b]/40 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2 min-w-0">
            {isOpen ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            )}
            {res.passed ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span className="text-xs font-medium text-slate-100 truncate">{res.name}</span>
            {res.isHidden && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-400">
                <Lock className="w-2.5 h-2.5" />
                Hidden
              </span>
            )}
            {res.logs.length > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-sky-500/15 text-[10px] text-sky-300 font-mono">
                {res.logs.length} log{res.logs.length > 1 ? 's' : ''}
              </span>
            )}
          </div>
          <span className="text-[11px] font-mono text-slate-400 shrink-0 ml-2">
            {res.durationMs} ms
          </span>
        </button>

        {isOpen && (
          <div className="px-3 pb-3 pt-2 border-t border-slate-700/40 space-y-2 text-xs">
            {/* Expected / Actual */}
            <div className="grid grid-cols-1 gap-1.5 font-mono text-[11px]">
              <div className="flex items-start gap-2">
                <span className="text-slate-400 w-16 shrink-0">Expected:</span>
                <span className="text-emerald-300 break-all">{formatVal(res.expected)}</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-slate-400 w-16 shrink-0">Actual:</span>
                <span
                  className={`break-all ${
                    res.passed ? 'text-emerald-200' : 'text-rose-300'
                  }`}
                >
                  {formatVal(res.actual)}
                </span>
              </div>
            </div>

            {/* Per-test Console Logs */}
            {res.logs.length > 0 && (
              <div className="rounded bg-[#02203c] border border-slate-700/60 p-2.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Console Output
                </div>
                <pre className="font-mono text-[11px] text-sky-200 whitespace-pre-wrap break-words leading-relaxed">
                  {res.logs.join('\n')}
                </pre>
              </div>
            )}

            {/* Error Stack Trace */}
            {res.error && (
              <div className="rounded bg-rose-950/50 border border-rose-500/35 p-2.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-rose-300 mb-1">
                  Error Trace
                </div>
                <pre className="font-mono text-[11px] text-rose-200 whitespace-pre-wrap break-words leading-relaxed">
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
    <div className="flex flex-col h-full bg-[#15314b] text-slate-100 overflow-hidden">
      {/* Header Tabs */}
      <div className="flex items-center justify-between bg-[#001528] border-b border-slate-700/50 px-2 shrink-0">
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => setActiveTab('results')}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors cursor-pointer ${
              activeTab === 'results'
                ? 'border-[#626ee3] text-white bg-[#15314b]/70'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Test Results</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('raw')}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors cursor-pointer ${
              activeTab === 'raw'
                ? 'border-[#626ee3] text-white bg-[#15314b]/70'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Raw Output</span>
          </button>
        </div>

        {activeTab === 'raw' && response && (
          <button
            type="button"
            onClick={handleCopyRaw}
            className="flex items-center gap-1 px-2 py-1 rounded text-[11px] text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            {copiedRaw ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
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
          <div className="flex flex-col items-center justify-center h-full gap-2.5 text-slate-300">
            <Loader2 className="w-6 h-6 animate-spin text-[#626ee3]" />
            <p className="text-xs font-medium">
              {runningMode === 'submit'
                ? 'Submitting against all test cases...'
                : 'Running sample & custom tests...'}
            </p>
          </div>
        ) : !response ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4 gap-2 text-slate-400">
            <Terminal className="w-7 h-7 text-slate-500/80" />
            <p className="text-xs font-medium text-slate-300">No execution output yet</p>
            <p className="text-[11px] text-slate-400 max-w-xs">
              Click <span className="text-slate-200 font-medium">Run Code</span> (or press{' '}
              <kbd className="px-1 py-0.5 rounded bg-[#001528] border border-slate-700 font-mono text-[10px]">
                Ctrl/Cmd+Enter
              </kbd>
              ) to execute your solution.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Summary Banner */}
            {response.compileError ? (
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-amber-500/15 border border-amber-500/35 text-amber-200">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="text-xs font-semibold">Compile / Runtime Error</span>
                </div>
                <span className="flex items-center gap-1 font-mono text-[11px] text-amber-300/90">
                  <Clock className="w-3 h-3" />
                  {response.totalDurationMs} ms
                </span>
              </div>
            ) : response.passedAll ? (
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-200">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-xs font-semibold">
                    All {response.passedCount}/{response.totalCount} Test Cases Passed!
                  </span>
                </div>
                <span className="flex items-center gap-1 font-mono text-[11px] text-emerald-300/90">
                  <Clock className="w-3 h-3" />
                  {response.totalDurationMs} ms
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-rose-500/15 border border-rose-500/35 text-rose-200">
                <div className="flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span className="text-xs font-semibold">
                    {response.passedCount}/{response.totalCount} Test Cases Passed
                  </span>
                </div>
                <span className="flex items-center gap-1 font-mono text-[11px] text-rose-300/90">
                  <Clock className="w-3 h-3" />
                  {response.totalDurationMs} ms
                </span>
              </div>
            )}

            {activeTab === 'results' ? (
              <div className="space-y-2.5">
                {response.compileError && (
                  <div className="rounded-lg bg-amber-950/40 border border-amber-500/30 p-3">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-amber-300 mb-1.5">
                      Error Details
                    </div>
                    <pre className="font-mono text-xs text-amber-100 whitespace-pre-wrap break-words leading-relaxed">
                      {response.compileError}
                    </pre>
                  </div>
                )}

                {response.results.map((res) => renderResultCard(res))}
              </div>
            ) : (
              <div className="rounded-lg bg-[#001528] border border-slate-700/70 p-3.5">
                <pre className="font-mono text-xs text-slate-200 whitespace-pre-wrap break-words leading-relaxed">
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
