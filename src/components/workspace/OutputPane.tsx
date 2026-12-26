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
        className={`rounded-xl border overflow-hidden transition-colors ${
          res.passed
            ? 'bg-[#04111f]/90 border-emerald-400/20 hover:border-emerald-400/35'
            : 'bg-[#04111f]/90 border-rose-400/30 hover:border-rose-400/45'
        }`}
      >
        <button
          type="button"
          onClick={() => toggleExpand(res.testId)}
          className="w-full flex items-center justify-between px-3.5 py-2.5 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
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
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white/[0.05] border border-white/[0.08] text-[10px] text-slate-400">
                <Lock className="w-2.5 h-2.5" />
                Hidden
              </span>
            )}
            {res.logs.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/25 text-[10px] text-sky-300 font-mono tabular-nums">
                {res.logs.length} log{res.logs.length > 1 ? 's' : ''}
              </span>
            )}
          </div>
          <span className="text-[11px] font-mono tabular-nums text-slate-400 shrink-0 ml-2">
            {res.durationMs} ms
          </span>
        </button>

        {isOpen && (
          <div className="px-3.5 pb-3.5 pt-2.5 border-t border-white/[0.06] space-y-2.5 text-xs">
            {/* Expected / Actual */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[11px]">
              <div className="rounded-lg bg-[#08192b]/80 border border-white/[0.06] px-2.5 py-2">
                <div className="text-[10px] font-sans font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Expected
                </div>
                <div className="text-emerald-300 break-all">{formatVal(res.expected)}</div>
              </div>
              <div
                className={`rounded-lg bg-[#08192b]/80 border px-2.5 py-2 ${
                  res.passed ? 'border-emerald-400/25' : 'border-rose-400/30'
                }`}
              >
                <div className="text-[10px] font-sans font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Actual
                </div>
                <div
                  className={`break-all ${
                    res.passed ? 'text-emerald-200' : 'text-rose-300'
                  }`}
                >
                  {formatVal(res.actual)}
                </div>
              </div>
            </div>

            {/* Per-test Console Logs */}
            {res.logs.length > 0 && (
              <div className="rounded-lg bg-[#051322] border border-sky-400/20 overflow-hidden">
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-sky-500/[0.08] border-b border-sky-400/15 text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                  <Terminal className="w-3 h-3" />
                  Console Output
                </div>
                <pre className="p-2.5 font-mono text-[11px] text-sky-200 whitespace-pre-wrap break-words leading-relaxed">
                  {res.logs.join('\n')}
                </pre>
              </div>
            )}

            {/* Error Stack Trace */}
            {res.error && (
              <div className="rounded-lg bg-rose-950/35 border border-rose-400/30 overflow-hidden">
                <div className="px-2.5 py-1.5 bg-rose-500/15 border-b border-rose-400/20 text-[10px] font-semibold uppercase tracking-wider text-rose-300">
                  Error Trace
                </div>
                <pre className="p-2.5 font-mono text-[11px] text-rose-200 whitespace-pre-wrap break-words leading-relaxed">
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
    <div className="flex flex-col h-full bg-[#08192b] text-slate-100 overflow-hidden">
      {/* Header Tabs */}
      <div className="flex items-center justify-between bg-[#061526] border-b border-white/[0.08] px-2.5 py-1.5 shrink-0">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('results')}
            className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              activeTab === 'results'
                ? 'bg-indigo-500/15 text-white border border-indigo-400/35 shadow-[0_0_12px_rgba(99,102,241,0.18)]'
                : 'border border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
            }`}
          >
            <CheckCircle2
              className={`w-3.5 h-3.5 ${
                activeTab === 'results' ? 'text-indigo-400' : 'text-slate-500'
              }`}
            />
            <span>Test Results</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('raw')}
            className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              activeTab === 'raw'
                ? 'bg-indigo-500/15 text-white border border-indigo-400/35 shadow-[0_0_12px_rgba(99,102,241,0.18)]'
                : 'border border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
            }`}
          >
            <Terminal
              className={`w-3.5 h-3.5 ${
                activeTab === 'raw' ? 'text-indigo-400' : 'text-slate-500'
              }`}
            />
            <span>Raw Output</span>
          </button>
        </div>

        {activeTab === 'raw' && response && (
          <button
            type="button"
            onClick={handleCopyRaw}
            className="flex items-center gap-1 px-2 py-1 rounded-md text-[11px] text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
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
            <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
            <p className="text-xs font-medium">
              {runningMode === 'submit'
                ? 'Submitting against all test cases...'
                : 'Running sample & custom tests...'}
            </p>
          </div>
        ) : !response ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4 gap-2.5 text-slate-400">
            <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center">
              <Terminal className="w-5 h-5 text-slate-500" />
            </div>
            <p className="text-xs font-medium text-slate-300">No execution output yet</p>
            <p className="text-[11px] text-slate-400 max-w-xs">
              Click <span className="text-slate-200 font-medium">Run</span> (or press{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-[#04111f] border border-white/[0.1] font-mono text-[10px] text-slate-300">
                Ctrl/Cmd+Enter
              </kbd>
              ) to execute your solution.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Summary Banner */}
            {response.compileError ? (
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-amber-500/[0.12] border border-amber-400/35 shadow-[0_0_20px_rgba(245,158,11,0.12)] text-amber-200">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="text-xs font-semibold">Compile / Runtime Error</span>
                </div>
                <span className="flex items-center gap-1 font-mono tabular-nums text-[11px] text-amber-300/90">
                  <Clock className="w-3 h-3" />
                  {response.totalDurationMs} ms
                </span>
              </div>
            ) : response.passedAll ? (
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-500/[0.12] border border-emerald-400/35 shadow-[0_0_22px_rgba(16,185,129,0.14)] text-emerald-200">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-xs font-semibold">
                    All {response.passedCount}/{response.totalCount} Test Cases Passed!
                  </span>
                </div>
                <span className="flex items-center gap-1 font-mono tabular-nums text-[11px] text-emerald-300/90">
                  <Clock className="w-3 h-3" />
                  {response.totalDurationMs} ms
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-rose-500/[0.12] border border-rose-400/35 shadow-[0_0_20px_rgba(244,63,94,0.12)] text-rose-200">
                <div className="flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span className="text-xs font-semibold">
                    {response.passedCount}/{response.totalCount} Test Cases Passed
                  </span>
                </div>
                <span className="flex items-center gap-1 font-mono tabular-nums text-[11px] text-rose-300/90">
                  <Clock className="w-3 h-3" />
                  {response.totalDurationMs} ms
                </span>
              </div>
            )}

            {activeTab === 'results' ? (
              <div className="space-y-2.5">
                {response.compileError && (
                  <div className="rounded-xl bg-amber-950/35 border border-amber-400/30 overflow-hidden">
                    <div className="px-3 py-1.5 bg-amber-500/15 border-b border-amber-400/20 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                      Error Details
                    </div>
                    <pre className="p-3 font-mono text-xs text-amber-100 whitespace-pre-wrap break-words leading-relaxed">
                      {response.compileError}
                    </pre>
                  </div>
                )}

                {response.results.map((res) => renderResultCard(res))}
              </div>
            ) : (
              <div className="rounded-xl bg-[#051322] border border-white/[0.08] p-3.5 shadow-inner">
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
