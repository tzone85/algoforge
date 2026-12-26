import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock,
  Code2,
  Cpu,
  Lightbulb,
  RotateCcw,
  Search,
  Timer,
  XCircle,
} from 'lucide-react';
import type {
  DesignCaseStudy,
  FrontendChallenge,
  SuiteProgress,
  TrackCatalog,
  TrackLesson,
} from '../../shared/suiteTypes';
import { FrontendSandboxView } from './FrontendSandboxView';
import { LessonPlayer } from './LessonPlayer';
import { SystemDesignWorkspace } from './SystemDesignWorkspace';

export interface TrackHubViewProps {
  track: TrackCatalog;
  suiteProgress: SuiteProgress;
  onToggleLesson: (id: string) => void;
  onToggleDesign: (id: string) => void;
  onToggleFrontend: (id: string) => void;
  onChangeDesignScratchpad: (id: string, text: string) => void;
  onRecordQuizScore: (trackId: string, scorePercent: number) => void;
}

type HubTab = 'lessons' | 'design' | 'frontend' | 'glossary' | 'quiz';
type QuizStatus = 'idle' | 'active' | 'submitted';

function formatCountdown(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getDesignDifficultyBadgeClass(
  difficulty: DesignCaseStudy['difficulty'],
): string {
  switch (difficulty) {
    case 'Medium':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Hard':
      return 'bg-orange-50 text-orange-800 border-orange-200';
    case 'Very Hard':
      return 'bg-rose-50 text-rose-800 border-rose-200';
  }
}

function getFrontendDifficultyBadgeClass(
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

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export const TrackHubView: React.FC<TrackHubViewProps> = ({
  track,
  suiteProgress,
  onToggleLesson,
  onToggleDesign,
  onToggleFrontend,
  onChangeDesignScratchpad,
  onRecordQuizScore,
}) => {
  const sortedLessons = useMemo(
    () => [...track.lessons].sort((a, b) => a.order - b.order),
    [track.lessons],
  );

  const hasDesignQuestions = track.designQuestions.length > 0;
  const hasFrontendChallenges = Boolean(
    track.frontendChallenges && track.frontendChallenges.length > 0,
  );

  const [activeTab, setActiveTab] = useState<HubTab>('lessons');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    sortedLessons[0]?.id ?? '',
  );
  const [selectedDesignId, setSelectedDesignId] = useState<string | null>(null);
  const [selectedFrontendId, setSelectedFrontendId] = useState<string | null>(
    null,
  );

  // Glossary state
  const [glossarySearch, setGlossarySearch] = useState<string>('');
  const [glossaryCategory, setGlossaryCategory] = useState<string>('All');

  // Timed Quiz state
  const quizDurationSec = Math.max(60, track.quiz.length * 60);
  const [quizStatus, setQuizStatus] = useState<QuizStatus>('idle');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(quizDurationSec);
  const [lastScorePercent, setLastScorePercent] = useState<number>(0);

  // Reset track-scoped state when switching tracks
  useEffect(() => {
    setActiveTab('lessons');
    setSelectedLessonId(sortedLessons[0]?.id ?? '');
    setSelectedDesignId(null);
    setSelectedFrontendId(null);
    setGlossarySearch('');
    setGlossaryCategory('All');
    setQuizStatus('idle');
    setQuizAnswers({});
    setSecondsLeft(Math.max(60, track.quiz.length * 60));
    setLastScorePercent(0);
  }, [track.id, sortedLessons, track.quiz.length]);

  // Overall track completion metrics
  const { completedCount, totalCount, completionPercent } = useMemo(() => {
    const lessonCompletedSet = new Set(suiteProgress.completedLessonIds);
    const designCompletedSet = new Set(suiteProgress.completedDesignIds);
    const frontendCompletedSet = new Set(suiteProgress.completedFrontendIds);

    const lessonsDone = track.lessons.filter((l) =>
      lessonCompletedSet.has(l.id),
    ).length;
    const designsDone = track.designQuestions.filter((d) =>
      designCompletedSet.has(d.id),
    ).length;
    const frontendsDone = (track.frontendChallenges ?? []).filter((f) =>
      frontendCompletedSet.has(f.id),
    ).length;

    const total =
      track.lessons.length +
      track.designQuestions.length +
      (track.frontendChallenges?.length ?? 0);
    const completed = lessonsDone + designsDone + frontendsDone;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      completedCount: completed,
      totalCount: total,
      completionPercent: percent,
    };
  }, [track, suiteProgress]);

  const bestQuizScore = suiteProgress.quizBestScores[track.id];

  // Grouped lessons for sidebar
  const groupedLessons = useMemo(() => {
    const groups: { name: string; lessons: TrackLesson[] }[] = [];
    const groupMap = new Map<string, TrackLesson[]>();
    for (const lesson of sortedLessons) {
      const existing = groupMap.get(lesson.moduleGroup);
      if (existing) {
        existing.push(lesson);
      } else {
        const list = [lesson];
        groupMap.set(lesson.moduleGroup, list);
        groups.push({ name: lesson.moduleGroup, lessons: list });
      }
    }
    return groups;
  }, [sortedLessons]);

  const activeLessonIndex = useMemo(() => {
    const idx = sortedLessons.findIndex((l) => l.id === selectedLessonId);
    return idx >= 0 ? idx : 0;
  }, [sortedLessons, selectedLessonId]);

  const activeLesson = sortedLessons[activeLessonIndex] ?? null;
  const prevLesson =
    activeLessonIndex > 0 ? sortedLessons[activeLessonIndex - 1] : null;
  const nextLesson =
    activeLessonIndex < sortedLessons.length - 1
      ? sortedLessons[activeLessonIndex + 1]
      : null;

  const activeDesign = useMemo(
    () => track.designQuestions.find((d) => d.id === selectedDesignId) ?? null,
    [track.designQuestions, selectedDesignId],
  );

  const activeFrontend = useMemo(
    () =>
      (track.frontendChallenges ?? []).find(
        (f) => f.id === selectedFrontendId,
      ) ?? null,
    [track.frontendChallenges, selectedFrontendId],
  );

  // Glossary categories & filtering
  const glossaryCategories = useMemo(() => {
    const unique = Array.from(new Set(track.glossary.map((g) => g.category)));
    return ['All', ...unique];
  }, [track.glossary]);

  const filteredGlossary = useMemo(() => {
    const query = glossarySearch.trim().toLowerCase();
    return track.glossary.filter((item) => {
      const matchesCategory =
        glossaryCategory === 'All' || item.category === glossaryCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        item.term.toLowerCase().includes(query) ||
        item.definition.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.example ? item.example.toLowerCase().includes(query) : false)
      );
    });
  }, [track.glossary, glossarySearch, glossaryCategory]);

  // Quiz submission handler
  const handleSubmitQuiz = useCallback(() => {
    const total = track.quiz.length;
    if (total === 0) {
      setLastScorePercent(0);
      setQuizStatus('submitted');
      return;
    }
    let correct = 0;
    for (const q of track.quiz) {
      if (quizAnswers[q.id] === q.correctIndex) {
        correct += 1;
      }
    }
    const percent = Math.round((correct / total) * 100);
    setLastScorePercent(percent);
    setQuizStatus('submitted');
    onRecordQuizScore(track.id, percent);
  }, [track.id, track.quiz, quizAnswers, onRecordQuizScore]);

  // Quiz countdown timer
  useEffect(() => {
    if (quizStatus !== 'active') return;
    if (secondsLeft <= 0) {
      handleSubmitQuiz();
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [quizStatus, secondsLeft, handleSubmitQuiz]);

  const handleStartQuiz = () => {
    setQuizAnswers({});
    setSecondsLeft(quizDurationSec);
    setLastScorePercent(0);
    setQuizStatus('active');
  };

  const handleSelectQuizOption = (questionId: string, optionIndex: number) => {
    setQuizAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const answeredQuizCount = Object.keys(quizAnswers).length;
  const correctQuizCount = useMemo(() => {
    return track.quiz.reduce(
      (acc, q) => acc + (quizAnswers[q.id] === q.correctIndex ? 1 : 0),
      0,
    );
  }, [track.quiz, quizAnswers]);

  const handleSwitchTab = (tab: HubTab) => {
    setActiveTab(tab);
    if (tab !== 'design') setSelectedDesignId(null);
    if (tab !== 'frontend') setSelectedFrontendId(null);
  };

  const isLessonCompleted = (id: string) =>
    suiteProgress.completedLessonIds.includes(id);
  const isDesignCompleted = (id: string) =>
    suiteProgress.completedDesignIds.includes(id);
  const isFrontendCompleted = (id: string) =>
    suiteProgress.completedFrontendIds.includes(id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Enterprise Track Header */}
      <header className="af-card rounded-lg p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
                {track.shortName} Track
              </span>
              {bestQuizScore !== undefined && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 tabular-nums">
                  <Award className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Best Quiz: {bestQuizScore}%</span>
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {track.name}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {track.tagline}
            </p>
          </div>

          {/* Completion Progress Bar */}
          <div className="w-full lg:w-80 bg-slate-50 border border-slate-200 rounded-lg p-3.5 shrink-0">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-slate-700">
                Track Completion
              </span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {completionPercent}% ({completedCount}/{totalCount})
              </span>
            </div>
            <div
              className="w-full h-2 bg-slate-200 rounded-full overflow-hidden"
              role="progressbar"
              aria-valuenow={completionPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Track completion progress"
            >
              <div
                className="h-full bg-blue-700 rounded-full transition-all duration-300"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Sub-Tabs Navigation */}
        <nav
          role="tablist"
          aria-label={`${track.name} sections`}
          className="flex flex-wrap items-center gap-1.5 mt-5 pt-4 border-t border-slate-200"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'lessons'}
            onClick={() => handleSwitchTab('lessons')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'lessons'
                ? 'bg-blue-700 text-white'
                : 'text-slate-700 bg-white border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Courses &amp; Lessons</span>
            <span
              className={`ml-1 px-1.5 py-0.5 rounded text-[11px] font-mono tabular-nums ${
                activeTab === 'lessons'
                  ? 'bg-blue-800 text-blue-100'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {track.lessons.length}
            </span>
          </button>

          {hasDesignQuestions && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'design'}
              onClick={() => handleSwitchTab('design')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'design'
                  ? 'bg-blue-700 text-white'
                  : 'text-slate-700 bg-white border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Cpu className="w-4 h-4" />
              <span>Design Questions</span>
              <span
                className={`ml-1 px-1.5 py-0.5 rounded text-[11px] font-mono tabular-nums ${
                  activeTab === 'design'
                    ? 'bg-blue-800 text-blue-100'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {track.designQuestions.length}
              </span>
            </button>
          )}

          {hasFrontendChallenges && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'frontend'}
              onClick={() => handleSwitchTab('frontend')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'frontend'
                  ? 'bg-blue-700 text-white'
                  : 'text-slate-700 bg-white border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Code2 className="w-4 h-4" />
              <span>Frontend Sandbox</span>
              <span
                className={`ml-1 px-1.5 py-0.5 rounded text-[11px] font-mono tabular-nums ${
                  activeTab === 'frontend'
                    ? 'bg-blue-800 text-blue-100'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {track.frontendChallenges?.length ?? 0}
              </span>
            </button>
          )}

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'glossary'}
            onClick={() => handleSwitchTab('glossary')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'glossary'
                ? 'bg-blue-700 text-white'
                : 'text-slate-700 bg-white border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <BookMarked className="w-4 h-4" />
            <span>Glossary</span>
            <span
              className={`ml-1 px-1.5 py-0.5 rounded text-[11px] font-mono tabular-nums ${
                activeTab === 'glossary'
                  ? 'bg-blue-800 text-blue-100'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {track.glossary.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'quiz'}
            onClick={() => handleSwitchTab('quiz')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'quiz'
                ? 'bg-blue-700 text-white'
                : 'text-slate-700 bg-white border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>Timed Quiz</span>
            <span
              className={`ml-1 px-1.5 py-0.5 rounded text-[11px] font-mono tabular-nums ${
                activeTab === 'quiz'
                  ? 'bg-blue-800 text-blue-100'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {track.quiz.length}
            </span>
          </button>
        </nav>
      </header>

      {/* TAB 1: COURSES & LESSONS */}
      {activeTab === 'lessons' && (
        <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-6 items-start">
          {/* Sidebar grouped by moduleGroup */}
          <aside className="lg:sticky lg:top-20 lg:max-h-[calc(100vh-6.5rem)] overflow-y-auto af-card rounded-lg p-3.5 space-y-4">
            {groupedLessons.map((group) => (
              <div key={group.name} className="space-y-1.5">
                <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-100">
                  {group.name}
                </div>
                <div className="space-y-1">
                  {group.lessons.map((lesson) => {
                    const isActive = activeLesson?.id === lesson.id;
                    const done = isLessonCompleted(lesson.id);
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => setSelectedLessonId(lesson.id)}
                        className={`w-full text-left px-2.5 py-2 rounded-md transition-colors flex items-start gap-2.5 cursor-pointer ${
                          isActive
                            ? 'bg-blue-50 border border-blue-200 text-blue-900'
                            : 'border border-transparent hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <span className="mt-0.5 shrink-0">
                          {done ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <Circle
                              className={`w-4 h-4 ${
                                isActive ? 'text-blue-600' : 'text-slate-300'
                              }`}
                            />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div
                            className={`text-xs font-medium leading-snug ${
                              isActive ? 'text-blue-900' : 'text-slate-900'
                            }`}
                          >
                            {lesson.title}
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                            <Clock className="w-3 h-3" />
                            <span>{lesson.durationLabel}</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </aside>

          {/* Main Lesson Pane */}
          {activeLesson ? (
            <div className="space-y-5 min-w-0">
              {/* Lesson Header Bar */}
              <div className="af-card rounded-lg p-5 flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-medium text-slate-700">
                      {activeLesson.moduleGroup}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {activeLesson.durationLabel}
                    </span>
                    <span className="font-mono tabular-nums">
                      Lesson {activeLessonIndex + 1} of {sortedLessons.length}
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                    {activeLesson.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {activeLesson.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleLesson(activeLesson.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                    isLessonCompleted(activeLesson.id)
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                      : 'bg-blue-700 text-white hover:bg-blue-800 border border-blue-700'
                  }`}
                >
                  {isLessonCompleted(activeLesson.id) ? (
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

              {/* Interactive Lesson Player */}
              <LessonPlayer
                playerKey={`lesson_${activeLesson.id}`}
                title={activeLesson.title}
                chapters={activeLesson.chapters}
                diagram={activeLesson.diagram}
              />

              {/* Key Takeaways */}
              {activeLesson.keyTakeaways.length > 0 && (
                <section className="af-card rounded-lg p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-7 h-7 rounded-md bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
                      <Lightbulb className="w-3.5 h-3.5 text-blue-700" />
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Key Takeaways
                    </h3>
                  </div>
                  <ul className="space-y-2">
                    {activeLesson.keyTakeaways.map((point, idx) => (
                      <li
                        key={`${activeLesson.id}-kt-${idx}`}
                        className="flex items-start gap-2.5 text-sm text-slate-700"
                      >
                        <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{point}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Prev / Next Lesson Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  disabled={!prevLesson}
                  onClick={() => prevLesson && setSelectedLessonId(prevLesson.id)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-xs sm:text-sm font-medium bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>
                    {prevLesson ? `Previous: ${prevLesson.title}` : 'Previous Lesson'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={!nextLesson}
                  onClick={() => nextLesson && setSelectedLessonId(nextLesson.id)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-xs sm:text-sm font-medium bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <span>
                    {nextLesson ? `Next: ${nextLesson.title}` : 'Next Lesson'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="af-card rounded-lg p-10 text-center text-sm text-slate-600">
              No lessons available for this track yet.
            </div>
          )}
        </div>
      )}

      {/* TAB 2: DESIGN QUESTIONS */}
      {activeTab === 'design' && hasDesignQuestions && (
        <div>
          {activeDesign ? (
            <SystemDesignWorkspace
              caseStudy={activeDesign}
              completed={isDesignCompleted(activeDesign.id)}
              scratchpad={suiteProgress.designScratchpads[activeDesign.id] ?? ''}
              onToggleComplete={onToggleDesign}
              onChangeScratchpad={onChangeDesignScratchpad}
              onBack={() => setSelectedDesignId(null)}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {track.designQuestions.map((study) => {
                const done = isDesignCompleted(study.id);
                return (
                  <button
                    key={study.id}
                    type="button"
                    onClick={() => setSelectedDesignId(study.id)}
                    className="af-card af-card-hover rounded-lg p-5 text-left flex flex-col justify-between gap-4 cursor-pointer"
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getDesignDifficultyBadgeClass(
                              study.difficulty,
                            )}`}
                          >
                            {study.difficulty}
                          </span>
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                            {study.category}
                          </span>
                        </div>
                        {done ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Completed</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                            <Circle className="w-4 h-4" />
                            <span>Not started</span>
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-semibold text-slate-900">
                        {study.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                        {study.prompt}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                      <span className="text-slate-500 tabular-nums">
                        {study.clarifyingQuestions.length} clarifying Q&amp;As /{' '}
                        {study.apiEndpoints.length} endpoints
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-blue-700">
                        <span>Open Workspace</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: FRONTEND SANDBOX */}
      {activeTab === 'frontend' && hasFrontendChallenges && (
        <div>
          {activeFrontend ? (
            <FrontendSandboxView
              challenge={activeFrontend}
              completed={isFrontendCompleted(activeFrontend.id)}
              onToggleComplete={onToggleFrontend}
              onBack={() => setSelectedFrontendId(null)}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(track.frontendChallenges ?? []).map((challenge) => {
                const done = isFrontendCompleted(challenge.id);
                return (
                  <button
                    key={challenge.id}
                    type="button"
                    onClick={() => setSelectedFrontendId(challenge.id)}
                    className="af-card af-card-hover rounded-lg p-5 text-left flex flex-col justify-between gap-4 cursor-pointer"
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-800 border border-blue-200">
                            {challenge.category}
                          </span>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getFrontendDifficultyBadgeClass(
                              challenge.difficulty,
                            )}`}
                          >
                            {challenge.difficulty}
                          </span>
                        </div>
                        {done ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Completed</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                            <Circle className="w-4 h-4" />
                            <span>Not started</span>
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-semibold text-slate-900">
                        {challenge.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                        {challenge.prompt}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                      <span className="text-slate-500 tabular-nums">
                        {challenge.requirements.length} requirements
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-blue-700">
                        <span>Open Sandbox</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: GLOSSARY */}
      {activeTab === 'glossary' && (
        <div className="space-y-4">
          <div className="af-card rounded-lg p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={glossarySearch}
                  onChange={(e) => setGlossarySearch(e.target.value)}
                  placeholder={`Search ${track.shortName} terms, definitions, or examples...`}
                  aria-label="Search glossary terms"
                  className="w-full pl-9 pr-3.5 py-2 text-sm rounded-md border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:ring-2 focus:ring-blue-100 outline-none"
                />
              </div>
              <span className="text-xs text-slate-500 font-mono tabular-nums shrink-0">
                Showing {filteredGlossary.length} of {track.glossary.length} terms
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {glossaryCategories.map((cat) => {
                const active = glossaryCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setGlossaryCategory(cat)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-700 text-white'
                        : 'bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredGlossary.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredGlossary.map((item) => (
                <article
                  key={item.id}
                  className="af-card rounded-lg p-5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm sm:text-base font-semibold text-slate-900">
                        {item.term}
                      </h3>
                      <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
                        {item.category}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {item.definition}
                    </p>
                  </div>

                  {item.example && (
                    <div className="bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-xs text-slate-700">
                      <span className="font-semibold text-slate-900">
                        Example:{' '}
                      </span>
                      <span className="font-mono">{item.example}</span>
                    </div>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="af-card rounded-lg p-10 text-center space-y-2">
              <p className="text-sm font-medium text-slate-800">
                No glossary terms match your filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setGlossarySearch('');
                  setGlossaryCategory('All');
                }}
                className="text-xs font-semibold text-blue-700 hover:text-blue-800 cursor-pointer"
              >
                Reset search and filters
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: TIMED QUIZ */}
      {activeTab === 'quiz' && (
        <div className="space-y-5">
          {quizStatus === 'idle' && (
            <div className="af-card rounded-lg p-6 sm:p-8 max-w-2xl mx-auto text-center space-y-5">
              <div className="w-12 h-12 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center mx-auto">
                <Timer className="w-6 h-6 text-blue-700" />
              </div>

              <div className="space-y-2">
                <h2 className="text-xl font-bold text-slate-900">
                  {track.name} Timed Knowledge Check
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Test your mastery of core {track.shortName} concepts under interview time constraints. You will receive detailed explanations for every question after submitting.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                <div className="bg-slate-50 border border-slate-200 rounded-md p-3.5">
                  <div className="text-xs text-slate-500">Questions</div>
                  <div className="text-lg font-bold text-slate-900 tabular-nums">
                    {track.quiz.length}
                  </div>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-md p-3.5">
                  <div className="text-xs text-slate-500">Time Limit</div>
                  <div className="text-lg font-bold text-slate-900 tabular-nums">
                    {Math.round(quizDurationSec / 60)} min
                  </div>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-md p-3.5">
                  <div className="text-xs text-slate-500">Best Score</div>
                  <div className="text-lg font-bold text-slate-900 tabular-nums">
                    {bestQuizScore !== undefined ? `${bestQuizScore}%` : 'Not taken'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={track.quiz.length === 0}
                onClick={handleStartQuiz}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-md text-sm font-semibold bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-50 transition-colors cursor-pointer"
              >
                <ClipboardCheck className="w-4 h-4" />
                <span>Start Quiz</span>
              </button>
            </div>
          )}

          {quizStatus === 'active' && (
            <div className="space-y-5">
              {/* Sticky Timer & Submit Bar */}
              <div className="af-card rounded-lg px-4 py-3.5 sm:px-5 sticky top-16 z-10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4">
                  <div
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border font-mono text-sm font-semibold tabular-nums ${
                      secondsLeft <= 60
                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                        : 'bg-slate-50 text-slate-900 border-slate-200'
                    }`}
                  >
                    <Timer className="w-4 h-4" />
                    <span>{formatCountdown(secondsLeft)}</span>
                  </div>
                  <span className="text-xs sm:text-sm text-slate-600 tabular-nums">
                    Answered:{' '}
                    <strong className="text-slate-900">
                      {answeredQuizCount} / {track.quiz.length}
                    </strong>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleSubmitQuiz}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs sm:text-sm font-semibold bg-blue-700 text-white hover:bg-blue-800 transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Submit Quiz</span>
                </button>
              </div>

              {/* Question Cards */}
              <div className="space-y-4">
                {track.quiz.map((question, qIdx) => {
                  const selectedIdx = quizAnswers[question.id];
                  return (
                    <fieldset
                      key={question.id}
                      className="af-card rounded-lg p-5 space-y-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-mono font-semibold text-slate-500 tabular-nums">
                          Question {qIdx + 1} of {track.quiz.length}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                          {question.topic}
                        </span>
                      </div>

                      <legend className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
                        {question.prompt}
                      </legend>

                      <div className="space-y-2 pt-1">
                        {question.options.map((option, optIdx) => {
                          const isSelected = selectedIdx === optIdx;
                          return (
                            <label
                              key={`${question.id}-opt-${optIdx}`}
                              className={`flex items-start gap-3 p-3 rounded-md border transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-blue-50 border-blue-600 text-slate-900'
                                  : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                              }`}
                            >
                              <input
                                type="radio"
                                name={`quiz-${question.id}`}
                                checked={isSelected}
                                onChange={() =>
                                  handleSelectQuizOption(question.id, optIdx)
                                }
                                className="mt-1 accent-blue-700 shrink-0"
                              />
                              <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-slate-100 border border-slate-200 text-[11px] font-mono font-semibold text-slate-700 shrink-0 mt-0.5">
                                {OPTION_LETTERS[optIdx] ?? optIdx + 1}
                              </span>
                              <span className="text-xs sm:text-sm leading-relaxed">
                                {option}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleSubmitQuiz}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-semibold bg-blue-700 text-white hover:bg-blue-800 transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Submit Quiz</span>
                </button>
              </div>
            </div>
          )}

          {quizStatus === 'submitted' && (
            <div className="space-y-5">
              {/* Graded Summary Card */}
              <div className="af-card rounded-lg p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-semibold border ${
                        lastScorePercent >= 70
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {lastScorePercent >= 70 ? 'Passed' : 'Keep Practicing'}
                    </span>
                    <span className="text-xs text-slate-500 font-mono tabular-nums">
                      Time remaining: {formatCountdown(secondsLeft)}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 tabular-nums">
                    Score: {lastScorePercent}% ({correctQuizCount} /{' '}
                    {track.quiz.length} correct)
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Review your answers and explanations below. Your best score is saved automatically.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleStartQuiz}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md text-xs sm:text-sm font-semibold bg-blue-700 text-white hover:bg-blue-800 transition-colors cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Retake Quiz</span>
                </button>
              </div>

              {/* Per-Question Review */}
              <div className="space-y-4">
                {track.quiz.map((question, qIdx) => {
                  const chosen = quizAnswers[question.id];
                  const isCorrect = chosen === question.correctIndex;
                  return (
                    <article
                      key={`review-${question.id}`}
                      className="af-card rounded-lg p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {isCorrect ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Correct</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200">
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Incorrect</span>
                            </span>
                          )}
                          <span className="text-xs font-mono text-slate-500 tabular-nums">
                            Question {qIdx + 1}
                          </span>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                          {question.topic}
                        </span>
                      </div>

                      <h3 className="text-sm sm:text-base font-semibold text-slate-900">
                        {question.prompt}
                      </h3>

                      <div className="space-y-1.5">
                        {question.options.map((option, optIdx) => {
                          const isCorrectOption = optIdx === question.correctIndex;
                          const isUserChoice = optIdx === chosen;
                          let rowClass =
                            'bg-white border-slate-200 text-slate-600';
                          if (isCorrectOption) {
                            rowClass =
                              'bg-emerald-50 border-emerald-300 text-emerald-900 font-medium';
                          } else if (isUserChoice && !isCorrectOption) {
                            rowClass =
                              'bg-rose-50 border-rose-300 text-rose-900';
                          }
                          return (
                            <div
                              key={`review-${question.id}-opt-${optIdx}`}
                              className={`flex items-start justify-between gap-3 px-3 py-2 rounded-md border text-xs sm:text-sm ${rowClass}`}
                            >
                              <div className="flex items-start gap-2.5">
                                <span className="font-mono font-semibold shrink-0">
                                  {OPTION_LETTERS[optIdx] ?? optIdx + 1}.
                                </span>
                                <span>{option}</span>
                              </div>
                              <div className="shrink-0 text-[11px] font-semibold">
                                {isCorrectOption && 'Correct Answer'}
                                {isUserChoice && !isCorrectOption && 'Your Answer'}
                              </div>
                            </div>
                          );
                        })}
                        {chosen === undefined && (
                          <div className="text-xs text-rose-700 font-medium pt-1">
                            No option selected before submission.
                          </div>
                        )}
                      </div>

                      <div className="bg-slate-50 border border-slate-200 rounded-md p-3.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                        <span className="font-semibold text-slate-900">
                          Explanation:{' '}
                        </span>
                        {question.explanation}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TrackHubView;
