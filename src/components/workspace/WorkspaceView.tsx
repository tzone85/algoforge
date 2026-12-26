import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Clock,
  LayoutGrid,
  Columns2,
  FlaskConical,
  Terminal,
} from 'lucide-react';
import type {
  Question,
  QuestionProgress,
  LanguageId,
  TestCase,
  RunCodeRequest,
  RunCodeResponse,
  QuestionStatus,
} from '../../shared/types';
import { PromptPane } from './PromptPane';
import { EditorPane } from './EditorPane';
import { TestsPane } from './TestsPane';
import { OutputPane } from './OutputPane';

export interface WorkspaceViewProps {
  question: Question;
  progress: QuestionProgress;
  allQuestions: Question[];
  layoutMode: 'quad' | 'split';
  fontSize: number;
  onChangeLayout: (mode: 'quad' | 'split') => void;
  onChangeFontSize: (size: number) => void;
  onUpdateProgress: (questionId: string, patch: Partial<QuestionProgress>) => void;
  onRunCode: (req: RunCodeRequest) => Promise<RunCodeResponse>;
  onSelectQuestion: (questionId: string) => void;
  onBack: () => void;
  assessmentBanner?: React.ReactNode;
}

type DragTarget = 'col' | 'leftRow' | 'rightRow' | null;

function getInitialCode(
  question: Question,
  progress: QuestionProgress,
  language: LanguageId
): string {
  const saved = progress.savedCode?.[language];
  if (saved !== undefined && saved !== '') return saved;
  return (
    question.starterCode[language] ??
    `// Write your ${language} solution for ${question.title}\n`
  );
}

export const WorkspaceView: React.FC<WorkspaceViewProps> = ({
  question,
  progress,
  allQuestions,
  layoutMode,
  fontSize,
  onChangeLayout,
  onChangeFontSize,
  onUpdateProgress,
  onRunCode,
  onSelectQuestion,
  onBack,
  assessmentBanner,
}) => {
  const [language, setLanguage] = useState<LanguageId>(
    progress.lastLanguage || 'javascript'
  );
  const [code, setCode] = useState<string>(() =>
    getInitialCode(question, progress, progress.lastLanguage || 'javascript')
  );
  const [customTestsByQuestion, setCustomTestsByQuestion] = useState<
    Record<string, TestCase[]>
  >({});
  const [runResponse, setRunResponse] = useState<RunCodeResponse | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [runningMode, setRunningMode] = useState<'run' | 'submit' | null>(null);
  const [splitBottomTab, setSplitBottomTab] = useState<'tests' | 'output'>('tests');

  // Resizable splitter percentages
  const [colSplit, setColSplit] = useState(44);
  const [leftRowSplit, setLeftRowSplit] = useState(62);
  const [rightRowSplit, setRightRowSplit] = useState(64);
  const [activeDrag, setActiveDrag] = useState<DragTarget>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const rightColRef = useRef<HTMLDivElement>(null);
  const saveTimerRef = useRef<number | null>(null);

  // Sync editor state when switching questions
  useEffect(() => {
    const lang = progress.lastLanguage || 'javascript';
    setLanguage(lang);
    setCode(getInitialCode(question, progress, lang));
    setRunResponse(null);
    setIsRunning(false);
    setRunningMode(null);
  }, [question.id]);

  // Clear pending debounce timer on unmount
  useEffect(() => {
    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  // Smooth pointer dragging for splitters
  useEffect(() => {
    if (!activeDrag) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (activeDrag === 'col' && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        if (rect.width <= 0) return;
        const pct = ((e.clientX - rect.left) / rect.width) * 100;
        setColSplit(Math.min(72, Math.max(26, pct)));
      } else if (activeDrag === 'leftRow' && leftColRef.current) {
        const rect = leftColRef.current.getBoundingClientRect();
        if (rect.height <= 0) return;
        const pct = ((e.clientY - rect.top) / rect.height) * 100;
        setLeftRowSplit(Math.min(78, Math.max(25, pct)));
      } else if (activeDrag === 'rightRow' && rightColRef.current) {
        const rect = rightColRef.current.getBoundingClientRect();
        if (rect.height <= 0) return;
        const pct = ((e.clientY - rect.top) / rect.height) * 100;
        setRightRowSplit(Math.min(80, Math.max(25, pct)));
      }
    };

    const handlePointerUp = () => {
      setActiveDrag(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [activeDrag]);

  const persistCode = useCallback(
    (targetLang: LanguageId, nextCode: string) => {
      onUpdateProgress(question.id, {
        lastLanguage: targetLang,
        savedCode: {
          ...progress.savedCode,
          [targetLang]: nextCode,
        },
        status: progress.status === 'unsolved' ? 'in_progress' : progress.status,
      });
    },
    [onUpdateProgress, progress.savedCode, progress.status, question.id]
  );

  const handleCodeChange = (nextCode: string) => {
    setCode(nextCode);
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      persistCode(language, nextCode);
    }, 350);
  };

  const handleLanguageChange = (nextLang: LanguageId) => {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    const updatedSavedCode = {
      ...progress.savedCode,
      [language]: code,
    };
    const nextCode =
      updatedSavedCode[nextLang] !== undefined && updatedSavedCode[nextLang] !== ''
        ? (updatedSavedCode[nextLang] as string)
        : question.starterCode[nextLang] ??
          `// Write your ${nextLang} solution for ${question.title}\n`;

    setLanguage(nextLang);
    setCode(nextCode);
    onUpdateProgress(question.id, {
      lastLanguage: nextLang,
      savedCode: updatedSavedCode,
    });
  };

  const handleResetCode = () => {
    const starter =
      question.starterCode[language] ??
      `// Write your ${language} solution for ${question.title}\n`;
    setCode(starter);
    persistCode(language, starter);
  };

  const handleLoadSolution = (solLang: LanguageId, solCode: string) => {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    setLanguage(solLang);
    setCode(solCode);
    onUpdateProgress(question.id, {
      lastLanguage: solLang,
      savedCode: {
        ...progress.savedCode,
        [solLang]: solCode,
      },
    });
  };

  const handleChangeScratchpad = (text: string) => {
    onUpdateProgress(question.id, { scratchpad: text });
  };

  const customTests = customTestsByQuestion[question.id] ?? [];

  const handleAddCustomTest = (tc: TestCase) => {
    setCustomTestsByQuestion((prev) => ({
      ...prev,
      [question.id]: [...(prev[question.id] ?? []), tc],
    }));
  };

  const handleRemoveCustomTest = (testId: string) => {
    setCustomTestsByQuestion((prev) => ({
      ...prev,
      [question.id]: (prev[question.id] ?? []).filter((t) => t.id !== testId),
    }));
  };

  const executeCode = async (mode: 'run' | 'submit') => {
    if (isRunning) return;
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    persistCode(language, code);

    setIsRunning(true);
    setRunningMode(mode);
    if (layoutMode === 'split') {
      setSplitBottomTab('output');
    }

    try {
      const res = await onRunCode({
        questionId: question.id,
        language,
        code,
        mode,
        customTests,
      });
      setRunResponse(res);

      const nextStatus: QuestionStatus =
        mode === 'submit' && res.passedAll
          ? 'completed'
          : progress.status === 'completed'
          ? 'completed'
          : 'in_progress';

      onUpdateProgress(question.id, {
        attempts: (progress.attempts || 0) + 1,
        status: nextStatus,
        ...(nextStatus === 'completed' && !progress.completedAt
          ? { completedAt: new Date().toISOString() }
          : {}),
      });
    } catch (err) {
      setRunResponse({
        passedAll: false,
        passedCount: 0,
        totalCount: 0,
        totalDurationMs: 0,
        results: [],
        compileError: (err as Error).message || 'Execution failed unexpectedly.',
        rawOutput: (err as Error).stack || String(err),
      });
    } finally {
      setIsRunning(false);
      setRunningMode(null);
    }
  };

  const handleCycleStatus = () => {
    const nextStatus: QuestionStatus =
      progress.status === 'completed' ? 'unsolved' : 'completed';
    onUpdateProgress(question.id, {
      status: nextStatus,
      completedAt: nextStatus === 'completed' ? new Date().toISOString() : undefined,
    });
  };

  // Prev / Next navigation
  const currentIndex = allQuestions.findIndex((q) => q.id === question.id);
  const prevQuestion = currentIndex > 0 ? allQuestions[currentIndex - 1] : null;
  const nextQuestion =
    currentIndex >= 0 && currentIndex < allQuestions.length - 1
      ? allQuestions[currentIndex + 1]
      : null;

  return (
    <div
      className={`flex flex-col h-full bg-slate-50 text-slate-900 overflow-hidden ${
        activeDrag ? 'select-none' : ''
      }`}
    >
      {/* Top Sub-Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-white border-b border-slate-200 shrink-0">
        {/* Left: Breadcrumb (Questions / Category / Title) + Prev/Next */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-xs font-medium text-slate-700 hover:text-slate-900 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Questions</span>
          </button>

          {/* Prev / Next Controls */}
          <div className="flex items-center rounded-md bg-slate-50 border border-slate-200 p-0.5 shrink-0">
            <button
              type="button"
              disabled={!prevQuestion}
              onClick={() => prevQuestion && onSelectQuestion(prevQuestion.id)}
              className="p-1 rounded text-slate-600 hover:text-slate-900 hover:bg-white disabled:opacity-35 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors cursor-pointer"
              title={prevQuestion ? `Previous: ${prevQuestion.title}` : 'No previous question'}
              aria-label="Previous question"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-[11px] font-mono tabular-nums text-slate-600 select-none">
              {currentIndex >= 0 ? `${currentIndex + 1}/${allQuestions.length}` : '-'}
            </span>
            <button
              type="button"
              disabled={!nextQuestion}
              onClick={() => nextQuestion && onSelectQuestion(nextQuestion.id)}
              className="p-1 rounded text-slate-600 hover:text-slate-900 hover:bg-white disabled:opacity-35 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors cursor-pointer"
              title={nextQuestion ? `Next: ${nextQuestion.title}` : 'No next question'}
              aria-label="Next question"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Breadcrumb: Category / Status + Title */}
          <div className="flex items-center gap-1.5 min-w-0 ml-0.5">
            <span className="hidden md:inline text-slate-300 text-xs select-none">/</span>
            <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[11px] font-medium text-slate-600 truncate max-w-[140px]">
              {question.category}
            </span>
            <span className="hidden md:inline text-slate-300 text-xs select-none">/</span>

            <button
              type="button"
              onClick={handleCycleStatus}
              title={
                progress.status === 'completed'
                  ? 'Marked Completed (click to reset)'
                  : 'Mark as Completed'
              }
              className="flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-colors cursor-pointer min-w-0"
            >
              {progress.status === 'completed' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : progress.status === 'in_progress' ? (
                <Clock className="w-4 h-4 text-amber-600 shrink-0" />
              ) : (
                <Circle className="w-4 h-4 text-slate-400 shrink-0" />
              )}
              <span className="text-xs font-semibold text-slate-900 tracking-tight truncate max-w-[170px] sm:max-w-[260px] md:max-w-[340px]">
                {question.title}
              </span>
            </button>
          </div>
        </div>

        {/* Right: Segmented 4-Pane / Split Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            className="flex items-center p-0.5 rounded-md bg-slate-100 border border-slate-200"
            role="group"
            aria-label="Workspace layout mode"
          >
            <button
              type="button"
              onClick={() => onChangeLayout('quad')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                layoutMode === 'quad'
                  ? 'bg-white text-slate-900 border border-slate-200 shadow-xs font-semibold'
                  : 'border border-transparent text-slate-600 hover:text-slate-900'
              }`}
              title="4-Pane Quad Layout"
            >
              <LayoutGrid
                className={`w-3.5 h-3.5 ${
                  layoutMode === 'quad' ? 'text-blue-700' : 'text-slate-400'
                }`}
              />
              <span className="hidden md:inline">4-Pane</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeLayout('split')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                layoutMode === 'split'
                  ? 'bg-white text-slate-900 border border-slate-200 shadow-xs font-semibold'
                  : 'border border-transparent text-slate-600 hover:text-slate-900'
              }`}
              title="2-Column Split Layout"
            >
              <Columns2
                className={`w-3.5 h-3.5 ${
                  layoutMode === 'split' ? 'text-blue-700' : 'text-slate-400'
                }`}
              />
              <span className="hidden md:inline">Split</span>
            </button>
          </div>
        </div>
      </div>

      {/* Optional Assessment Mode Banner */}
      {assessmentBanner && <div className="shrink-0">{assessmentBanner}</div>}

      {/* Main Resizable Workspace Area */}
      <div
        ref={containerRef}
        className="flex-1 flex flex-col lg:flex-row overflow-hidden p-2 gap-0 bg-slate-50"
      >
        {/* Left Column */}
        <div
          ref={leftColRef}
          className="flex flex-col overflow-hidden min-w-0 min-h-0"
          style={{
            flexBasis: `${colSplit}%`,
            flexGrow: 0,
            flexShrink: 0,
          }}
        >
          {layoutMode === 'quad' ? (
            <>
              {/* Top-Left: PromptPane */}
              <div
                className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_1px_2px_0_rgba(15,23,42,0.04)] min-h-0"
                style={{
                  flexBasis: `${leftRowSplit}%`,
                  flexGrow: 0,
                  flexShrink: 0,
                }}
              >
                <PromptPane
                  question={question}
                  progress={progress}
                  activeLanguage={language}
                  onChangeScratchpad={handleChangeScratchpad}
                  onLoadSolution={handleLoadSolution}
                />
              </div>

              {/* Left Horizontal Drag Handle */}
              <div
                role="separator"
                aria-orientation="horizontal"
                onPointerDown={(e) => {
                  e.preventDefault();
                  setActiveDrag('leftRow');
                }}
                className={`h-2.5 my-0.5 rounded-full flex items-center justify-center cursor-row-resize shrink-0 group transition-colors hover:bg-blue-100 active:bg-blue-200 ${
                  activeDrag === 'leftRow' ? 'bg-blue-200' : ''
                }`}
              >
                <div
                  className={`h-[3px] w-12 rounded-full transition-colors ${
                    activeDrag === 'leftRow'
                      ? 'bg-blue-700'
                      : 'bg-slate-300 group-hover:bg-blue-600'
                  }`}
                />
              </div>

              {/* Bottom-Left: TestsPane */}
              <div className="flex-1 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_1px_2px_0_rgba(15,23,42,0.04)] min-h-0">
                <TestsPane
                  question={question}
                  customTests={customTests}
                  results={runResponse?.results ?? null}
                  onAddCustomTest={handleAddCustomTest}
                  onRemoveCustomTest={handleRemoveCustomTest}
                />
              </div>
            </>
          ) : (
            /* 2-Column Split: Full-height PromptPane */
            <div className="flex-1 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_1px_2px_0_rgba(15,23,42,0.04)] min-h-0">
              <PromptPane
                question={question}
                progress={progress}
                activeLanguage={language}
                onChangeScratchpad={handleChangeScratchpad}
                onLoadSolution={handleLoadSolution}
              />
            </div>
          )}
        </div>

        {/* Center Vertical Drag Handle */}
        <div
          role="separator"
          aria-orientation="vertical"
          onPointerDown={(e) => {
            e.preventDefault();
            setActiveDrag('col');
          }}
          className={`hidden lg:flex w-2.5 mx-0.5 rounded-full items-center justify-center cursor-col-resize shrink-0 group transition-colors hover:bg-blue-100 active:bg-blue-200 ${
            activeDrag === 'col' ? 'bg-blue-200' : ''
          }`}
        >
          <div
            className={`w-[3px] h-12 rounded-full transition-colors ${
              activeDrag === 'col'
                ? 'bg-blue-700'
                : 'bg-slate-300 group-hover:bg-blue-600'
            }`}
          />
        </div>

        {/* Right Column */}
        <div
          ref={rightColRef}
          className="flex-1 flex flex-col overflow-hidden min-w-0 min-h-0 mt-2 lg:mt-0"
        >
          {/* Top-Right: EditorPane */}
          <div
            className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_1px_2px_0_rgba(15,23,42,0.04)] min-h-0"
            style={{
              flexBasis: `${rightRowSplit}%`,
              flexGrow: 0,
              flexShrink: 0,
            }}
          >
            <EditorPane
              language={language}
              code={code}
              fontSize={fontSize}
              isRunning={isRunning}
              runningMode={runningMode}
              onChangeLanguage={handleLanguageChange}
              onChangeCode={handleCodeChange}
              onChangeFontSize={onChangeFontSize}
              onResetCode={handleResetCode}
              onRun={() => executeCode('run')}
              onSubmit={() => executeCode('submit')}
            />
          </div>

          {/* Right Horizontal Drag Handle */}
          <div
            role="separator"
            aria-orientation="horizontal"
            onPointerDown={(e) => {
              e.preventDefault();
              setActiveDrag('rightRow');
            }}
            className={`h-2.5 my-0.5 rounded-full flex items-center justify-center cursor-row-resize shrink-0 group transition-colors hover:bg-blue-100 active:bg-blue-200 ${
              activeDrag === 'rightRow' ? 'bg-blue-200' : ''
            }`}
          >
            <div
              className={`h-[3px] w-12 rounded-full transition-colors ${
                activeDrag === 'rightRow'
                  ? 'bg-blue-700'
                  : 'bg-slate-300 group-hover:bg-blue-600'
              }`}
            />
          </div>

          {/* Bottom-Right: OutputPane (Quad) or Tabbed Tests/Output (Split) */}
          <div className="flex-1 flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_1px_2px_0_rgba(15,23,42,0.04)] min-h-0">
            {layoutMode === 'quad' ? (
              <OutputPane
                response={runResponse}
                isRunning={isRunning}
                runningMode={runningMode}
              />
            ) : (
              <div className="flex flex-col h-full overflow-hidden bg-white">
                <div className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-50 border-b border-slate-200 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSplitBottomTab('tests')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                      splitBottomTab === 'tests'
                        ? 'bg-white text-slate-900 border border-slate-200 shadow-xs font-semibold'
                        : 'border border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <FlaskConical
                      className={`w-3.5 h-3.5 ${
                        splitBottomTab === 'tests' ? 'text-blue-700' : 'text-slate-400'
                      }`}
                    />
                    <span>Tests</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSplitBottomTab('output')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                      splitBottomTab === 'output'
                        ? 'bg-white text-slate-900 border border-slate-200 shadow-xs font-semibold'
                        : 'border border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <Terminal
                      className={`w-3.5 h-3.5 ${
                        splitBottomTab === 'output' ? 'text-blue-700' : 'text-slate-400'
                      }`}
                    />
                    <span>Output</span>
                    {runResponse && (
                      <span
                        className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-mono tabular-nums border ${
                          runResponse.passedAll
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-rose-50 text-rose-800 border-rose-200'
                        }`}
                      >
                        {runResponse.passedCount}/{runResponse.totalCount}
                      </span>
                    )}
                  </button>
                </div>
                <div className="flex-1 overflow-hidden">
                  {splitBottomTab === 'tests' ? (
                    <TestsPane
                      question={question}
                      customTests={customTests}
                      results={runResponse?.results ?? null}
                      onAddCustomTest={handleAddCustomTest}
                      onRemoveCustomTest={handleRemoveCustomTest}
                    />
                  ) : (
                    <OutputPane
                      response={runResponse}
                      isRunning={isRunning}
                      runningMode={runningMode}
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
