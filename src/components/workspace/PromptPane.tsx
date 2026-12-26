import React, { useState, useEffect } from 'react';
import {
  FileText,
  StickyNote,
  Lightbulb,
  PlayCircle,
  CheckCircle2,
  Clock,
  ChevronDown,
  ChevronRight,
  Copy,
  Check,
  Code2,
  Gauge,
  ListChecks,
  Trash2,
  Video,
  ExternalLink,
  Circle,
} from 'lucide-react';
import type {
  Question,
  QuestionProgress,
  LanguageId,
  Difficulty,
} from '../../shared/types';

export interface PromptPaneProps {
  question: Question;
  progress: QuestionProgress;
  activeLanguage: LanguageId;
  onChangeScratchpad: (text: string) => void;
  onLoadSolution: (language: LanguageId, code: string) => void;
}

type PromptTab = 'prompt' | 'scratchpad' | 'solutions' | 'walkthrough';

const DIFFICULTY_STYLES: Record<Difficulty, string> = {
  Easy: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Medium: 'bg-blue-50 text-blue-800 border-blue-200',
  Hard: 'bg-amber-50 text-amber-800 border-amber-200',
  'Very Hard': 'bg-rose-50 text-rose-800 border-rose-200',
};

const LANGUAGE_LABELS: Record<LanguageId, string> = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  python: 'Python',
  go: 'Go',
  java: 'Java',
  cpp: 'C++',
};

const ALL_LANGUAGES: LanguageId[] = [
  'javascript',
  'typescript',
  'python',
  'go',
  'java',
  'cpp',
];

function parseInlineFormatting(text: string): React.ReactNode[] {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('`') && token.endsWith('`') && token.length >= 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-100 border border-slate-200 text-slate-800 font-mono text-[0.84em]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith('**') && token.endsWith('**') && token.length >= 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

function toEmbedUrl(rawUrl: string): { type: 'iframe' | 'video' | 'link'; src: string } | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '');

    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const v = url.searchParams.get('v');
      if (v) return { type: 'iframe', src: `https://www.youtube.com/embed/${v}` };
      if (url.pathname.startsWith('/embed/')) return { type: 'iframe', src: trimmed };
    }
    if (host === 'youtu.be') {
      const id = url.pathname.slice(1).split('/')[0];
      if (id) return { type: 'iframe', src: `https://www.youtube.com/embed/${id}` };
    }
    if (host === 'vimeo.com') {
      const id = url.pathname.slice(1).split('/')[0];
      if (id && /^\d+$/.test(id)) {
        return { type: 'iframe', src: `https://player.vimeo.com/video/${id}` };
      }
    }
    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url.pathname)) {
      return { type: 'video', src: trimmed };
    }
    if (url.protocol === 'https:' || url.protocol === 'http:') {
      return { type: 'link', src: trimmed };
    }
  } catch {
    return null;
  }
  return null;
}

export const PromptPane: React.FC<PromptPaneProps> = ({
  question,
  progress,
  activeLanguage,
  onChangeScratchpad,
  onLoadSolution,
}) => {
  const [activeTab, setActiveTab] = useState<PromptTab>('prompt');
  const [showComplexity, setShowComplexity] = useState(false);
  const [openHints, setOpenHints] = useState<Record<number, boolean>>({});
  const [selectedApproachIdx, setSelectedApproachIdx] = useState(0);
  const [solutionLang, setSolutionLang] = useState<LanguageId>(activeLanguage);
  const [copiedSolution, setCopiedSolution] = useState(false);
  const [copiedSample, setCopiedSample] = useState<'input' | 'output' | null>(null);
  const [scratchpadSavedAt, setScratchpadSavedAt] = useState<string | null>(null);
  const [customVideoUrl, setCustomVideoUrl] = useState<string>('');
  const [videoInput, setVideoInput] = useState<string>('');

  useEffect(() => {
    setShowComplexity(false);
    setOpenHints({});
    setSelectedApproachIdx(0);
    setCopiedSolution(false);

    const storageKey = `algoforge_video_${question.id}`;
    const stored = typeof window !== 'undefined' ? window.localStorage.getItem(storageKey) : null;
    const initialVideo = stored ?? question.walkthrough.videoUrl ?? '';
    setCustomVideoUrl(initialVideo);
    setVideoInput(initialVideo);
  }, [question.id, question.walkthrough.videoUrl]);

  useEffect(() => {
    const approach = question.solutions[selectedApproachIdx];
    if (approach && approach.code[activeLanguage]) {
      setSolutionLang(activeLanguage);
    } else if (approach) {
      const firstAvail = ALL_LANGUAGES.find((l) => Boolean(approach.code[l]));
      if (firstAvail) setSolutionLang(firstAvail);
    }
  }, [activeLanguage, question.id, selectedApproachIdx, question.solutions]);

  const toggleHint = (idx: number) => {
    setOpenHints((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleCopyText = async (text: string, which: 'input' | 'output' | 'solution') => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === 'solution') {
        setCopiedSolution(true);
        setTimeout(() => setCopiedSolution(false), 1800);
      } else {
        setCopiedSample(which);
        setTimeout(() => setCopiedSample(null), 1500);
      }
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleScratchpadChange = (val: string) => {
    onChangeScratchpad(val);
    setScratchpadSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  };

  const handleSaveVideoUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = videoInput.trim();
    setCustomVideoUrl(cleaned);
    try {
      const storageKey = `algoforge_video_${question.id}`;
      if (cleaned) {
        window.localStorage.setItem(storageKey, cleaned);
      } else {
        window.localStorage.removeItem(storageKey);
      }
    } catch {
      // ignore storage quota errors
    }
  };

  const currentApproach = question.solutions[selectedApproachIdx] ?? question.solutions[0];
  const currentSolutionCode = currentApproach?.code[solutionLang] ?? '';
  const embedInfo = toEmbedUrl(customVideoUrl);

  const tabs: { id: PromptTab; label: string; icon: React.ReactNode }[] = [
    { id: 'prompt', label: 'Prompt', icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'scratchpad', label: 'Scratchpad', icon: <StickyNote className="w-3.5 h-3.5" /> },
    { id: 'solutions', label: 'Solutions', icon: <Lightbulb className="w-3.5 h-3.5" /> },
    { id: 'walkthrough', label: 'Walkthrough', icon: <PlayCircle className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="flex flex-col h-full bg-white text-slate-900 overflow-hidden select-text">
      {/* Pane Tab Bar */}
      <div className="flex items-center justify-between bg-slate-50 border-b border-slate-200 px-2.5 py-1.5 shrink-0">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-white text-slate-900 border border-slate-200 shadow-xs font-semibold'
                    : 'border border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <span className={isActive ? 'text-blue-700' : 'text-slate-400'}>
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-5">
        {activeTab === 'prompt' && (
          <div className="space-y-6 max-w-3xl">
            {/* Title & Badges */}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                    DIFFICULTY_STYLES[question.difficulty]
                  }`}
                >
                  {question.difficulty}
                </span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                  {question.category}
                </span>
                {progress.status === 'completed' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3" />
                    Completed
                  </span>
                ) : progress.status === 'in_progress' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200">
                    <Clock className="w-3 h-3" />
                    In Progress
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-50 text-slate-600 border border-slate-200">
                    <Circle className="w-2.5 h-2.5" />
                    Unsolved
                  </span>
                )}
              </div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">{question.title}</h1>
            </div>

            {/* Problem Statement */}
            <div className="space-y-3.5 text-[13.5px] leading-[1.7] text-slate-700">
              {question.prompt.split(/\n\n+/).map((paragraph, idx) => (
                <p key={idx} className="whitespace-pre-line">
                  {parseInlineFormatting(paragraph.trim())}
                </p>
              ))}
            </div>

            {/* Sample Input & Output */}
            <div className="grid grid-cols-1 gap-3.5">
              <div className="rounded-lg bg-slate-50 border border-slate-200 overflow-hidden">
                <div className="flex items-center justify-between px-3.5 py-2 bg-slate-100/70 border-b border-slate-200">
                  <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                    Sample Input
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyText(question.sampleInput, 'input')}
                    className="flex items-center gap-1 px-2 py-0.5 rounded text-[11px] text-slate-500 hover:text-slate-900 hover:bg-white transition-colors cursor-pointer"
                  >
                    {copiedSample === 'input' ? (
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
                </div>
                <pre className="p-3.5 text-xs font-mono text-slate-800 overflow-x-auto leading-relaxed">
                  {question.sampleInput}
                </pre>
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200 overflow-hidden">
                <div className="flex items-center justify-between px-3.5 py-2 bg-slate-100/70 border-b border-slate-200">
                  <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                    Sample Output
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyText(question.sampleOutput, 'output')}
                    className="flex items-center gap-1 px-2 py-0.5 rounded text-[11px] text-slate-500 hover:text-slate-900 hover:bg-white transition-colors cursor-pointer"
                  >
                    {copiedSample === 'output' ? (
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
                </div>
                <pre className="p-3.5 text-xs font-mono text-slate-800 overflow-x-auto leading-relaxed">
                  {question.sampleOutput}
                </pre>
              </div>
            </div>

            {/* Constraints */}
            {question.constraints.length > 0 && (
              <div>
                <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Constraints
                </h2>
                <ul className="space-y-1.5 text-xs text-slate-700 list-disc list-inside bg-slate-50 border border-slate-200 rounded-lg p-4">
                  {question.constraints.map((c, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {parseInlineFormatting(c)}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Optimal Space & Time Complexity Accordion */}
            <div className="rounded-lg border border-slate-200 hover:border-slate-300 bg-white overflow-hidden transition-colors">
              <button
                type="button"
                onClick={() => setShowComplexity((prev) => !prev)}
                className="w-full flex items-center justify-between px-4 py-3 text-left text-xs font-semibold text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <span className="flex items-center justify-center w-6 h-6 rounded-md bg-blue-50 border border-blue-200 text-blue-700">
                    <Gauge className="w-3.5 h-3.5" />
                  </span>
                  <span>Optimal Space &amp; Time Complexity</span>
                </span>
                {showComplexity ? (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                )}
              </button>
              {showComplexity && (
                <div className="px-4 pb-4 pt-2.5 border-t border-slate-200 bg-slate-50 space-y-2.5 text-xs">
                  <div className="flex flex-wrap gap-2 pt-0.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-blue-800 font-mono">
                      <span className="text-slate-500 font-sans text-[11px]">Time:</span>
                      {question.optimalComplexity.time}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-800 font-mono">
                      <span className="text-slate-500 font-sans text-[11px]">Space:</span>
                      {question.optimalComplexity.space}
                    </span>
                  </div>
                  {question.optimalComplexity.notes && (
                    <p className="text-slate-700 leading-relaxed pt-0.5">
                      {parseInlineFormatting(question.optimalComplexity.notes)}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Progressive Hints */}
            {question.hints.length > 0 && (
              <div className="space-y-2.5">
                <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Progressive Hints
                </h2>
                <div className="space-y-2">
                  {question.hints.map((hint, idx) => {
                    const isOpen = Boolean(openHints[idx]);
                    return (
                      <div
                        key={idx}
                        className="rounded-lg border border-slate-200 hover:border-slate-300 bg-white overflow-hidden transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => toggleHint(idx)}
                          className="w-full flex items-center justify-between px-4 py-2.5 text-left text-xs font-semibold text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5">
                            <span className="flex items-center justify-center w-6 h-6 rounded-md bg-amber-50 border border-amber-200 text-amber-800 font-mono text-[11px] tabular-nums">
                              {idx + 1}
                            </span>
                            <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                            <span>Hint {idx + 1}</span>
                          </span>
                          {isOpen ? (
                            <ChevronDown className="w-4 h-4 text-slate-400" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-slate-400" />
                          )}
                        </button>
                        {isOpen && (
                          <div className="px-4 pb-3.5 pt-2.5 border-t border-slate-200 bg-slate-50 text-xs leading-relaxed text-slate-700">
                            {parseInlineFormatting(hint)}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'scratchpad' && (
          <div className="flex flex-col h-full gap-3.5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Personal Scratchpad</h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Jot down edge cases, recurrence relations, or dry-run traces for{' '}
                  <span className="text-slate-900 font-medium">{question.title}</span>.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {scratchpadSavedAt && (
                  <span className="text-[11px] font-mono tabular-nums text-emerald-700">
                    Saved {scratchpadSavedAt}
                  </span>
                )}
                {progress.scratchpad && (
                  <button
                    type="button"
                    onClick={() => handleScratchpadChange('')}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs text-slate-600 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                    title="Clear scratchpad"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear
                  </button>
                )}
              </div>
            </div>

            <textarea
              value={progress.scratchpad}
              onChange={(e) => handleScratchpadChange(e.target.value)}
              placeholder={`// Notes for ${question.title}\n// - Edge cases:\n// - Approach ideas:\n// - Time / Space complexity:`}
              className="flex-1 w-full min-h-[260px] resize-none rounded-lg bg-slate-50 border border-slate-200 p-4 font-mono text-xs leading-relaxed text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
              spellCheck={false}
            />
          </div>
        )}

        {activeTab === 'solutions' && (
          <div className="space-y-5">
            {question.solutions.length === 0 ? (
              <div className="text-sm text-slate-500 py-8 text-center">
                No reference solutions available for this question yet.
              </div>
            ) : (
              <>
                {/* Approach Switcher */}
                <div className="flex flex-wrap items-center gap-2">
                  {question.solutions.map((sol, idx) => {
                    const active = idx === selectedApproachIdx;
                    return (
                      <button
                        key={sol.name + idx}
                        type="button"
                        onClick={() => setSelectedApproachIdx(idx)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-blue-50 text-blue-800 border-blue-300 font-semibold'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:text-slate-900'
                        }`}
                      >
                        Solution {idx + 1}: {sol.name}
                      </button>
                    );
                  })}
                </div>

                {currentApproach && (
                  <div className="space-y-4">
                    {/* Complexity Badges */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-xs font-mono text-blue-800">
                        <span className="text-slate-500 font-sans">Time:</span>
                        {currentApproach.timeComplexity}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-xs font-mono text-slate-800">
                        <span className="text-slate-500 font-sans">Space:</span>
                        {currentApproach.spaceComplexity}
                      </span>
                    </div>

                    {/* Explanation */}
                    <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-xs leading-relaxed text-slate-700 space-y-2.5">
                      {currentApproach.explanation.split(/\n\n+/).map((p, i) => (
                        <p key={i} className="whitespace-pre-line">
                          {parseInlineFormatting(p.trim())}
                        </p>
                      ))}
                    </div>

                    {/* Code Viewer */}
                    <div className="rounded-lg bg-white border border-slate-200 overflow-hidden">
                      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-slate-50 border-b border-slate-200">
                        <div className="flex items-center gap-1 flex-wrap">
                          {ALL_LANGUAGES.filter((l) => Boolean(currentApproach.code[l])).map(
                            (lang) => (
                              <button
                                key={lang}
                                type="button"
                                onClick={() => setSolutionLang(lang)}
                                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                                  solutionLang === lang
                                    ? 'bg-blue-50 text-blue-800 border border-blue-200 font-semibold'
                                    : 'border border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                }`}
                              >
                                {LANGUAGE_LABELS[lang]}
                              </button>
                            )
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={!currentSolutionCode}
                            onClick={() => handleCopyText(currentSolutionCode, 'solution')}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-white text-slate-700 border border-slate-200 hover:border-slate-300 hover:text-slate-900 disabled:opacity-40 transition-colors cursor-pointer"
                          >
                            {copiedSolution ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                <span className="text-emerald-700">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={!currentSolutionCode}
                            onClick={() => onLoadSolution(solutionLang, currentSolutionCode)}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-blue-700 hover:bg-blue-800 active:bg-blue-900 text-white disabled:opacity-40 transition-colors cursor-pointer"
                          >
                            <Code2 className="w-3.5 h-3.5" />
                            <span>Load into Editor</span>
                          </button>
                        </div>
                      </div>

                      {currentSolutionCode ? (
                        <pre className="p-4 text-xs font-mono text-slate-800 bg-slate-50/40 overflow-x-auto leading-relaxed">
                          <code>{currentSolutionCode}</code>
                        </pre>
                      ) : (
                        <div className="p-6 text-xs text-slate-500 text-center">
                          No solution snippet available for {LANGUAGE_LABELS[solutionLang]}.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {activeTab === 'walkthrough' && (
          <div className="space-y-6 max-w-3xl">
            {/* Optional Custom Video Embed */}
            <div className="rounded-lg bg-white border border-slate-200 overflow-hidden">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                  <span className="flex items-center justify-center w-6 h-6 rounded-md bg-blue-50 border border-blue-200 text-blue-700">
                    <Video className="w-3.5 h-3.5" />
                  </span>
                  <span>Video Explanation</span>
                </div>
                {embedInfo?.type === 'link' && (
                  <a
                    href={embedInfo.src}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-[11px] font-medium text-blue-700 hover:text-blue-800 hover:underline"
                  >
                    Open Video <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              <div className="p-4 space-y-3">
                {embedInfo?.type === 'iframe' && (
                  <div className="relative w-full aspect-video rounded-md overflow-hidden bg-slate-900 border border-slate-200">
                    <iframe
                      src={embedInfo.src}
                      title={`${question.title} Walkthrough Video`}
                      className="absolute inset-0 w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                )}
                {embedInfo?.type === 'video' && (
                  <video
                    src={embedInfo.src}
                    controls
                    className="w-full rounded-md bg-slate-900 border border-slate-200 max-h-64"
                  />
                )}
                {!embedInfo && (
                  <p className="text-xs text-slate-600">
                    Attach your own YouTube, Vimeo, or MP4 walkthrough video URL below to study
                    alongside the written guide.
                  </p>
                )}

                <form onSubmit={handleSaveVideoUrl} className="flex items-center gap-2">
                  <input
                    type="url"
                    value={videoInput}
                    onChange={(e) => setVideoInput(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=... or MP4 URL"
                    className="flex-1 px-3 py-1.5 rounded-md bg-white border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-md text-xs font-medium bg-blue-700 hover:bg-blue-800 text-white transition-colors cursor-pointer"
                  >
                    {customVideoUrl ? 'Update' : 'Attach'}
                  </button>
                  {customVideoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setVideoInput('');
                        setCustomVideoUrl('');
                        try {
                          window.localStorage.removeItem(`algoforge_video_${question.id}`);
                        } catch {
                          // ignore
                        }
                      }}
                      className="px-2.5 py-1.5 rounded-md text-xs text-slate-600 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </form>
              </div>
            </div>

            {/* Part 1: Conceptual Overview */}
            <section className="rounded-lg bg-white border border-slate-200 p-4 space-y-3.5">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-semibold uppercase tracking-wider">
                  Part 1
                </span>
                <h2 className="text-sm font-bold text-slate-900 tracking-tight">Conceptual Overview</h2>
              </div>
              <ol className="space-y-2.5">
                {question.walkthrough.conceptualOverview.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs leading-relaxed text-slate-700"
                  >
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-blue-50 border border-blue-200 text-blue-800 font-mono text-[11px] font-bold tabular-nums shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{parseInlineFormatting(step)}</span>
                  </li>
                ))}
              </ol>
            </section>

            {/* Part 2: Code Walkthrough */}
            <section className="rounded-lg bg-white border border-slate-200 p-4 space-y-3.5">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-semibold uppercase tracking-wider">
                  Part 2
                </span>
                <h2 className="text-sm font-bold text-slate-900 tracking-tight">Code Walkthrough</h2>
              </div>
              <ol className="space-y-2.5">
                {question.walkthrough.codeWalkthrough.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs leading-relaxed text-slate-700"
                  >
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-white border border-slate-300 text-slate-700 font-mono text-[11px] font-bold tabular-nums shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{parseInlineFormatting(step)}</span>
                  </li>
                ))}
              </ol>
            </section>

            {/* Key Takeaways */}
            {question.walkthrough.keyTakeaways.length > 0 && (
              <section className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-4 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                  <ListChecks className="w-3.5 h-3.5 text-emerald-700" />
                  Key Takeaways
                </h3>
                <ul className="space-y-1.5 text-xs text-emerald-950/90 list-disc list-inside leading-relaxed">
                  {question.walkthrough.keyTakeaways.map((item, idx) => (
                    <li key={idx}>{parseInlineFormatting(item)}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
