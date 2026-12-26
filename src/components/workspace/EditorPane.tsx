import React, { useState, useEffect, useRef, useMemo } from 'react';
import CodeMirror from '@uiw/react-codemirror';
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
      className="flex flex-col h-full bg-white text-slate-900 overflow-hidden"
      onKeyDownCapture={handleKeyDownCapture}
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-slate-50 border-b border-slate-200 shrink-0">
        {/* Left Controls: Language, Font Size, Reset */}
        <div className="flex items-center gap-2">
          {/* Custom Language Dropdown */}
          <div className="relative" ref={langMenuRef}>
            <button
              type="button"
              onClick={() => setLangMenuOpen((o) => !o)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-xs font-medium text-slate-800 transition-colors cursor-pointer"
              title="Select programming language"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  currentLangOption.liveExecutable ? 'bg-emerald-600' : 'bg-slate-400'
                }`}
              />
              <span>{currentLangOption.label}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                  langMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {langMenuOpen && (
              <div className="absolute left-0 top-full mt-1.5 w-52 rounded-lg bg-white border border-slate-200 shadow-lg py-1 z-30">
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
                          ? 'bg-blue-50 text-blue-800 font-semibold'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            opt.liveExecutable ? 'bg-emerald-600' : 'bg-slate-400'
                          }`}
                        />
                        {opt.label}
                      </span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium border ${
                          opt.liveExecutable
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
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
          <div className="flex items-center rounded-md bg-white border border-slate-200 overflow-hidden">
            <button
              type="button"
              onClick={() => onChangeFontSize(Math.max(11, fontSize - 1))}
              className="px-2 py-1.5 text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
              title="Decrease font size (A-)"
              aria-label="Decrease font size"
            >
              <span className="flex items-center gap-0.5 font-mono text-[11px]">
                A<Minus className="w-2.5 h-2.5" />
              </span>
            </button>
            <span className="px-1.5 text-[11px] font-mono tabular-nums text-slate-600 select-none border-x border-slate-200">
              {fontSize}
            </span>
            <button
              type="button"
              onClick={() => onChangeFontSize(Math.min(24, fontSize + 1))}
              className="px-2 py-1.5 text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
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
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
              confirmReset
                ? 'bg-rose-50 border-rose-300 text-rose-800 hover:bg-rose-100'
                : 'bg-white border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-50 hover:border-slate-300'
            }`}
            title="Reset code to starter template"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{confirmReset ? 'Confirm Reset?' : 'Reset'}</span>
          </button>
        </div>

        {/* Right Controls: Interview Timer, Run, Submit */}
        <div className="flex items-center gap-2">
          {/* Compact tabular-nums Stopwatch */}
          <div
            className={`flex items-center gap-1 rounded-md border px-2 py-1 transition-colors ${
              timerRunning
                ? 'bg-emerald-50/60 border-emerald-300'
                : 'bg-white border-slate-200'
            }`}
          >
            <Timer
              className={`w-3.5 h-3.5 ${timerRunning ? 'text-emerald-700' : 'text-slate-400'}`}
            />
            <span className="font-mono text-xs tabular-nums text-slate-800 min-w-[42px] text-center">
              {formatStopwatch(timerSeconds)}
            </span>
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              className="p-1 rounded hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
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
              className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
              title="Reset timer"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>

          {/* Run Button */}
          <button
            type="button"
            disabled={isRunning}
            onClick={onRun}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 active:bg-slate-100 border border-slate-300 text-xs font-semibold text-slate-800 disabled:opacity-50 transition-colors cursor-pointer"
            title="Run sample and custom tests (Ctrl/Cmd + Enter)"
          >
            {isRunning && runningMode === 'run' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-700" />
            ) : (
              <Play className="w-3.5 h-3.5 text-emerald-600" />
            )}
            <span>Run</span>
            <kbd className="hidden lg:inline-block ml-0.5 px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-mono text-slate-500 border border-slate-200">
              ⌘↵
            </kbd>
          </button>

          {/* Primary Submit Button */}
          <button
            type="button"
            disabled={isRunning}
            onClick={onSubmit}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-blue-700 hover:bg-blue-800 active:bg-blue-900 border border-blue-700 text-xs font-semibold text-white disabled:opacity-50 transition-colors cursor-pointer"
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
        <div className="px-3.5 py-1.5 bg-amber-50 border-b border-amber-200 text-[11px] text-amber-900 flex items-center justify-between shrink-0">
          <span>
            {currentLangOption.label} is available for syntax-highlighted practice. Switch to{' '}
            <strong className="text-amber-950 font-semibold">JavaScript</strong>,{' '}
            <strong className="text-amber-950 font-semibold">TypeScript</strong>, or{' '}
            <strong className="text-amber-950 font-semibold">Python</strong> for live sandbox execution.
          </span>
        </div>
      )}

      {/* CodeMirror Editor */}
      <div
        className="flex-1 overflow-hidden relative bg-white"
        style={{ fontSize: `${fontSize}px` }}
      >
        <CodeMirror
          value={code}
          height="100%"
          theme="light"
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
