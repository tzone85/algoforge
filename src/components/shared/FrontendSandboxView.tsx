import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CheckSquare,
  Circle,
  Code2,
  Eye,
  FileCode2,
  Lightbulb,
  PlayCircle,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import type { FrontendChallenge } from '../../shared/suiteTypes';
import { LessonPlayer } from './LessonPlayer';

export interface FrontendSandboxViewProps {
  challenge: FrontendChallenge;
  completed: boolean;
  onToggleComplete: (id: string) => void;
  onBack: () => void;
}

type LeftTab = 'prompt' | 'walkthrough';
type EditorTab = 'html' | 'css' | 'js';

function getDifficultyBadgeClass(
  difficulty: FrontendChallenge['difficulty'],
): string {
  switch (difficulty) {
    case 'Easy':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'Medium':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Hard':
      return 'bg-rose-50 text-rose-800 border-rose-200';
  }
}

function buildPreviewSrcDoc(html: string, css: string, js: string): string {
  const safeJs = js.replace(/<\/script>/gi, '<\\/script>');
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <style>
      *, *::before, *::after { box-sizing: border-box; }
      body {
        margin: 0;
        padding: 16px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        color: #0f172a;
        background-color: #ffffff;
      }
      #__preview_runtime_error {
        display: none;
        margin-top: 12px;
        padding: 10px 12px;
        border-radius: 6px;
        border: 1px solid #fecdd3;
        background: #fff1f2;
        color: #9f1239;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 12px;
        white-space: pre-wrap;
      }
      ${css}
    </style>
  </head>
  <body>
    ${html}
    <div id="__preview_runtime_error" role="alert"></div>
    <script>
      (function () {
        var showError = function (msg) {
          var box = document.getElementById('__preview_runtime_error');
          if (box) {
            box.style.display = 'block';
            box.textContent = 'Runtime error: ' + msg;
          }
        };
        window.addEventListener('error', function (e) {
          showError(e.message || 'Unknown error');
        });
        try {
          ${safeJs}
        } catch (err) {
          showError(err && err.message ? err.message : String(err));
        }
      })();
    </script>
  </body>
</html>`;
}

export const FrontendSandboxView: React.FC<FrontendSandboxViewProps> = ({
  challenge,
  completed,
  onToggleComplete,
  onBack,
}) => {
  const [leftTab, setLeftTab] = useState<LeftTab>('prompt');
  const [editorTab, setEditorTab] = useState<EditorTab>('html');
  const [html, setHtml] = useState<string>(challenge.starterHtml);
  const [css, setCss] = useState<string>(challenge.starterCss);
  const [js, setJs] = useState<string>(challenge.starterJs);
  const [previewRevision, setPreviewRevision] = useState<number>(0);

  useEffect(() => {
    setHtml(challenge.starterHtml);
    setCss(challenge.starterCss);
    setJs(challenge.starterJs);
    setLeftTab('prompt');
    setEditorTab('html');
    setPreviewRevision((n) => n + 1);
  }, [
    challenge.id,
    challenge.starterHtml,
    challenge.starterCss,
    challenge.starterJs,
  ]);

  const srcDoc = useMemo(
    () => buildPreviewSrcDoc(html, css, js),
    [html, css, js],
  );

  const activeCode =
    editorTab === 'html' ? html : editorTab === 'css' ? css : js;

  const setActiveCode = (value: string) => {
    if (editorTab === 'html') {
      setHtml(value);
    } else if (editorTab === 'css') {
      setCss(value);
    } else {
      setJs(value);
    }
  };

  const handleReset = () => {
    setHtml(challenge.starterHtml);
    setCss(challenge.starterCss);
    setJs(challenge.starterJs);
    setPreviewRevision((n) => n + 1);
  };

  const handleLoadSolution = () => {
    setHtml(challenge.solutionHtml);
    setCss(challenge.solutionCss);
    setJs(challenge.solutionJs);
    setPreviewRevision((n) => n + 1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const nextValue = `${activeCode.slice(0, start)}  ${activeCode.slice(end)}`;
      setActiveCode(nextValue);
      window.requestAnimationFrame(() => {
        target.selectionStart = start + 2;
        target.selectionEnd = start + 2;
      });
    }
  };

  const activeLineCount = activeCode ? activeCode.split('\n').length : 1;

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="af-card rounded-lg px-4 py-3.5 sm:px-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <h2 className="text-base sm:text-lg font-semibold text-slate-900 truncate">
              {challenge.title}
            </h2>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-800 border border-blue-200">
              {challenge.category}
            </span>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getDifficultyBadgeClass(
                challenge.difficulty,
              )}`}
            >
              {challenge.difficulty}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={handleLoadSolution}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100 transition-colors cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Load Solution</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleComplete(challenge.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              completed
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                : 'bg-blue-700 text-white hover:bg-blue-800 border border-blue-700'
            }`}
          >
            {completed ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>Completed</span>
              </>
            ) : (
              <>
                <Circle className="w-4 h-4" />
                <span>Mark Completed</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Two-Column Sandbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Prompt & Walkthrough */}
        <div className="lg:col-span-5 af-card rounded-lg overflow-hidden">
          <div
            role="tablist"
            aria-label="Challenge instructions and walkthrough"
            className="flex items-center border-b border-slate-200 bg-slate-50 px-2 pt-2 gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={leftTab === 'prompt'}
              onClick={() => setLeftTab('prompt')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-t-md border-b-2 transition-colors cursor-pointer ${
                leftTab === 'prompt'
                  ? 'bg-white text-blue-700 border-blue-700'
                  : 'text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5" />
              <span>Prompt &amp; Requirements</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={leftTab === 'walkthrough'}
              onClick={() => setLeftTab('walkthrough')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-t-md border-b-2 transition-colors cursor-pointer ${
                leftTab === 'walkthrough'
                  ? 'bg-white text-blue-700 border-blue-700'
                  : 'text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <PlayCircle className="w-3.5 h-3.5" />
              <span>Interactive Walkthrough</span>
            </button>
          </div>

          <div className="p-5 bg-white">
            {leftTab === 'prompt' ? (
              <div className="space-y-5">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-2">
                    Problem Statement
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-700">
                    {challenge.prompt}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-2.5">
                    Functional Requirements
                  </h3>
                  <ul className="space-y-2">
                    {challenge.requirements.map((req, idx) => (
                      <li
                        key={`${challenge.id}-req-${idx}`}
                        className="flex items-start gap-2.5 bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-xs sm:text-sm text-slate-700"
                      >
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white border border-slate-300 text-[11px] font-semibold text-slate-700 shrink-0 mt-0.5 tabular-nums">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <LessonPlayer
                playerKey={`frontend_${challenge.id}`}
                title={challenge.title}
                chapters={challenge.walkthroughChapters}
              />
            )}
          </div>
        </div>

        {/* Right Column: Code Editor (Top) + Live Preview (Bottom) */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Code Editor Panel */}
          <div className="af-card rounded-lg overflow-hidden flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-2 pt-2">
              <div
                role="tablist"
                aria-label="Code editor language tabs"
                className="flex items-center gap-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={editorTab === 'html'}
                  onClick={() => setEditorTab('html')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-t-md border-b-2 transition-colors cursor-pointer ${
                    editorTab === 'html'
                      ? 'bg-white text-blue-700 border-blue-700'
                      : 'text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  <span>HTML</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={editorTab === 'css'}
                  onClick={() => setEditorTab('css')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-t-md border-b-2 transition-colors cursor-pointer ${
                    editorTab === 'css'
                      ? 'bg-white text-blue-700 border-blue-700'
                      : 'text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>CSS</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={editorTab === 'js'}
                  onClick={() => setEditorTab('js')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-t-md border-b-2 transition-colors cursor-pointer ${
                    editorTab === 'js'
                      ? 'bg-white text-blue-700 border-blue-700'
                      : 'text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>JavaScript</span>
                </button>
              </div>

              <span className="text-[11px] font-mono text-slate-500 px-2 pb-1.5 tabular-nums">
                {activeLineCount} {activeLineCount === 1 ? 'line' : 'lines'} (Tab = 2 spaces)
              </span>
            </div>

            <div className="bg-white">
              <textarea
                value={activeCode}
                onChange={(e) => setActiveCode(e.target.value)}
                onKeyDown={handleKeyDown}
                spellCheck={false}
                aria-label={`${editorTab.toUpperCase()} code editor`}
                className="w-full h-72 p-4 font-mono text-xs sm:text-sm text-slate-900 bg-white outline-none resize-y leading-relaxed"
              />
            </div>
          </div>

          {/* Live Preview Panel */}
          <div className="af-card rounded-lg overflow-hidden flex flex-col">
            <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-blue-700" />
                <span className="text-xs font-semibold text-slate-900">
                  Live Preview
                </span>
                <span className="text-[11px] font-mono text-slate-500">
                  sandboxed iframe
                </span>
              </div>

              <button
                type="button"
                onClick={() => setPreviewRevision((n) => n + 1)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 transition-colors cursor-pointer"
                title="Reload preview"
              >
                <RotateCw className="w-3 h-3" />
                <span>Reload</span>
              </button>
            </div>

            <div className="bg-white h-80 sm:h-96">
              <iframe
                key={previewRevision}
                title="Live Preview"
                sandbox="allow-scripts"
                srcDoc={srcDoc}
                className="w-full h-full border-0 bg-white"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FrontendSandboxView;
