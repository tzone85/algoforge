import React, { useState, useEffect, useRef, useMemo } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { oneDark } from '@codemirror/theme-one-dark';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { java } from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
import {
  Play,
  Send,
  RotateCcw,
  Timer,
  Pause,
  ChevronDown,
  Loader2,
  Minus,
  Plus,
} from 'lucide-react';
import type { LanguageId } from '../../shared/types';

export interface EditorPaneProps {
  language: LanguageId;
  code: string;
  fontSize: number;
  isRunning: boolean;
  runningMode: 'run' | 'submit' | null;
  onChangeLanguage: (lang: LanguageId) => void;
  onChangeCode: (code: string) => void;
  onChangeFontSize: (size: number) => void;
  onResetCode: () => void;
  onRun: () => void;
  onSubmit: () => void;
}

interface LanguageOption {
  id: LanguageId;
  label: string;
  liveExecutable: boolean;
}

const LANGUAGE_OPTIONS: LanguageOption[] = [
  { id: 'javascript', label: 'JavaScript', liveExecutable: true },
  { id: 'typescript', label: 'TypeScript', liveExecutable: true },
  { id: 'python', label: 'Python', liveExecutable: true },
  { id: 'go', label: 'Go', liveExecutable: false },
  { id: 'java', label: 'Java', liveExecutable: false },
  { id: 'cpp', label: 'C++', liveExecutable: false },
];

function formatStopwatch(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

export const EditorPane: React.FC<EditorPaneProps> = ({
  language,
  code,
  fontSize,
  isRunning,
  runningMode,
  onChangeLanguage,
  onChangeCode,
  onChangeFontSize,
  onResetCode,
  onRun,
  onSubmit,
}) => {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    if (!langMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [langMenuOpen]);

  useEffect(() => {
    if (!confirmReset) return;
    const id = window.setTimeout(() => setConfirmReset(false), 3000);
    return () => window.clearTimeout(id);
  }, [confirmReset]);

  const extensions = useMemo(() => {
    switch (language) {
      case 'javascript':
        return [javascript()];
      case 'typescript':
        return [javascript({ typescript: true })];
      case 'python':
        return [python()];
      case 'java':
        return [java()];
      case 'cpp':
      case 'go':
      default:
        return [cpp()];
    }
  }, [language]);

  const currentLangOption =
    LANGUAGE_OPTIONS.find((opt) => opt.id === language) ?? LANGUAGE_OPTIONS[0];

  const handleKeyDownCapture = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      if (!isRunning) {
        if (e.shiftKey) {
          onSubmit();
        } else {
          onRun();
        }
      }
    }
  };

  const handleResetClick = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setConfirmReset(false);
    onResetCode();
  };

  return (
    <div
      className="flex flex-col h-full bg-[#051322] text-slate-100 overflow-hidden"
      onKeyDownCapture={handleKeyDownCapture}
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#061526] border-b border-white/[0.08] shrink-0">
        {/* Left Controls: Language, Font Size, Reset */}
        <div className="flex items-center gap-2">
          {/* Custom Language Dropdown */}
          <div className="relative" ref={langMenuRef}>
            <button
              type="button"
              onClick={() => setLangMenuOpen((o) => !o)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#0a1d32] hover:bg-[#0e253d] border border-white/[0.08] hover:border-white/[0.16] text-xs font-medium text-slate-100 transition-all cursor-pointer"
              title="Select programming language"
            >
              {currentLangOption.liveExecutable ? (
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.7)]" />
                </span>
              ) : (
                <span className="w-2 h-2 rounded-full bg-slate-500" />
              )}
              <span>{currentLangOption.label}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                  langMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {langMenuOpen && (
              <div className="absolute left-0 top-full mt-1.5 w-52 rounded-xl bg-[#08192b]/95 backdrop-blur-xl border border-white/[0.12] shadow-[0_16px_40px_rgba(0,0,0,0.65)] py-1.5 z-30">
                {LANGUAGE_OPTIONS.map((opt) => {
                  const selected = opt.id === language;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onChangeLanguage(opt.id);
                        setLangMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-1.5 text-xs transition-colors cursor-pointer ${
                        selected
                          ? 'bg-indigo-500/20 text-white font-semibold'
                          : 'text-slate-300 hover:bg-white/[0.05] hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            opt.liveExecutable
                              ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]'
                              : 'bg-slate-500'
                          }`}
                        />
                        {opt.label}
                      </span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                          opt.liveExecutable
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-white/[0.05] text-slate-400'
                        }`}
                      >
                        {opt.liveExecutable ? 'Live' : 'Ref'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Font Size Controls */}
          <div className="flex items-center rounded-lg bg-[#0a1d32] border border-white/[0.08] overflow-hidden">
            <button
              type="button"
              onClick={() => onChangeFontSize(Math.max(11, fontSize - 1))}
              className="px-2 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
              title="Decrease font size (A-)"
              aria-label="Decrease font size"
            >
              <span className="flex items-center gap-0.5 font-mono text-[11px]">
                A<Minus className="w-2.5 h-2.5" />
              </span>
            </button>
            <span className="px-1.5 text-[11px] font-mono tabular-nums text-slate-400 select-none border-x border-white/[0.06]">
              {fontSize}
            </span>
            <button
              type="button"
              onClick={() => onChangeFontSize(Math.min(24, fontSize + 1))}
              className="px-2 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
              title="Increase font size (A+)"
              aria-label="Increase font size"
            >
              <span className="flex items-center gap-0.5 font-mono text-[11px]">
                A<Plus className="w-2.5 h-2.5" />
              </span>
            </button>
          </div>

          {/* Reset to Starter Code */}
          <button
            type="button"
            onClick={handleResetClick}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
              confirmReset
                ? 'bg-rose-500/20 border-rose-400/45 text-rose-200 hover:bg-rose-500/30 shadow-[0_0_12px_rgba(244,63,94,0.18)]'
                : 'bg-[#0a1d32] border-white/[0.08] text-slate-300 hover:text-white hover:bg-[#0e253d] hover:border-white/[0.15]'
            }`}
            title="Reset code to starter template"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{confirmReset ? 'Confirm Reset?' : 'Reset'}</span>
          </button>
        </div>

        {/* Right Controls: Interview Timer, Run, Submit */}
        <div className="flex items-center gap-2">
          {/* Compact tabular-nums Stopwatch Pill */}
          <div
            className={`flex items-center gap-1 rounded-full bg-[#04111f] border px-2.5 py-1 transition-all ${
              timerRunning
                ? 'border-emerald-400/35 shadow-[0_0_14px_rgba(16,185,129,0.14)]'
                : 'border-white/[0.08]'
            }`}
          >
            <Timer
              className={`w-3.5 h-3.5 ${timerRunning ? 'text-emerald-400' : 'text-slate-400'}`}
            />
            <span className="font-mono text-xs tabular-nums text-slate-200 min-w-[42px] text-center">
              {formatStopwatch(timerSeconds)}
            </span>
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              className="p-1 rounded-full hover:bg-white/[0.08] text-slate-300 hover:text-white transition-colors cursor-pointer"
              title={timerRunning ? 'Pause timer' : 'Start interview timer'}
            >
              {timerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setTimerSeconds(0);
              }}
              className="p-1 rounded-full hover:bg-white/[0.08] text-slate-400 hover:text-white transition-colors cursor-pointer"
              title="Reset timer"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>

          {/* Elevated Run Button */}
          <button
            type="button"
            disabled={isRunning}
            onClick={onRun}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0e253d] hover:bg-[#143252] border border-white/[0.12] hover:border-white/[0.2] text-xs font-semibold text-white shadow-sm disabled:opacity-50 transition-all cursor-pointer"
            title="Run sample & custom tests (Ctrl/Cmd + Enter)"
          >
            {isRunning && runningMode === 'run' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-400" />
            ) : (
              <Play className="w-3.5 h-3.5 text-emerald-400" />
            )}
            <span>Run</span>
            <kbd className="hidden lg:inline-block ml-0.5 px-1.5 py-0.5 rounded bg-[#04111f] text-[10px] font-mono text-slate-400 border border-white/[0.1]">
              ⌘↵
            </kbd>
          </button>

          {/* Gradient Submit Button */}
          <button
            type="button"
            disabled={isRunning}
            onClick={onSubmit}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-indigo-500 via-indigo-500 to-sky-500 hover:from-indigo-400 hover:via-indigo-400 hover:to-sky-400 border border-indigo-300/25 text-xs font-semibold text-white shadow-[0_0_18px_rgba(99,102,241,0.35)] hover:shadow-[0_0_24px_rgba(99,102,241,0.5)] disabled:opacity-50 transition-all cursor-pointer"
            title="Submit against all test cases (Ctrl/Cmd + Shift + Enter)"
          >
            {isRunning && runningMode === 'submit' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span>Submit</span>
          </button>
        </div>
      </div>

      {/* Non-executable language banner */}
      {!currentLangOption.liveExecutable && (
        <div className="px-3.5 py-1.5 bg-amber-500/[0.08] border-b border-amber-400/20 text-[11px] text-amber-200/90 flex items-center justify-between shrink-0">
          <span>
            {currentLangOption.label} is available for syntax-highlighted practice. Switch to{' '}
            <strong className="text-emerald-300">JavaScript</strong>,{' '}
            <strong className="text-emerald-300">TypeScript</strong>, or{' '}
            <strong className="text-emerald-300">Python</strong> for live sandbox execution.
          </span>
        </div>
      )}

      {/* CodeMirror Editor */}
      <div
        className="flex-1 overflow-hidden relative bg-[#051322]"
        style={{ fontSize: `${fontSize}px` }}
      >
        <CodeMirror
          value={code}
          height="100%"
          theme={oneDark}
          extensions={extensions}
          onChange={(val) => onChangeCode(val)}
          basicSetup={{
            lineNumbers: true,
            highlightActiveLineGutter: true,
            highlightActiveLine: true,
            foldGutter: true,
            autocompletion: true,
            bracketMatching: true,
            closeBrackets: true,
            indentOnInput: true,
            tabSize: 2,
          }}
          className="h-full"
        />
      </div>
    </div>
  );
};
