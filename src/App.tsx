import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  Assessment,
  AssessmentAttempt,
  Question,
  QuestionProgress,
  RunCodeRequest,
  RunCodeResponse,
  UserState,
} from './shared/types';
import type { ProductTrackId, SuiteProgress } from './shared/suiteTypes';
import { BUILTIN_QUESTIONS } from './data/questions';
import { CRASH_COURSE_LESSONS } from './data/crashCourse';
import { CURATED_ASSESSMENTS } from './data/assessments';
import {
  BEHAVIORAL_TOPICS,
  SPECIALIZED_TRACKS,
  TRACK_BY_ID,
} from './data/suite';
import {
  DEFAULT_USER_STATE,
  deleteCustomQuestion,
  fetchQuestions,
  fetchUserState,
  runCode,
  saveCustomQuestion,
  saveUserState,
  updateQuestion,
} from './lib/api';
import { Navbar, type NavTab } from './components/pages/Navbar';
import { QuestionsLibrary } from './components/pages/QuestionsLibrary';
import { CrashCourseView } from './components/pages/CrashCourseView';
import {
  AssessmentBanner,
  AssessmentsView,
} from './components/pages/AssessmentsView';
import { QuestionStudio } from './components/pages/QuestionStudio';
import {
  CertificatesView,
  type TrackProgressSummary,
} from './components/pages/CertificatesView';
import { TrackHubView } from './components/shared/TrackHubView';
import { WorkspaceView } from './components/workspace/WorkspaceView';

interface ActiveAssessmentSession {
  assessment: Assessment;
  startedAt: string;
  passedQuestionIds: string[];
}

const SUITE_PROGRESS_KEY = 'algoforge_suite_progress_v1';

const DEFAULT_SUITE_PROGRESS: SuiteProgress = {
  completedLessonIds: [],
  completedDesignIds: [],
  completedFrontendIds: [],
  designScratchpads: {},
  quizBestScores: {},
};

function loadSuiteProgress(): SuiteProgress {
  try {
    const raw = window.localStorage.getItem(SUITE_PROGRESS_KEY);
    if (!raw) return DEFAULT_SUITE_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<SuiteProgress>;
    return {
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds
        : [],
      completedDesignIds: Array.isArray(parsed.completedDesignIds)
        ? parsed.completedDesignIds
        : [],
      completedFrontendIds: Array.isArray(parsed.completedFrontendIds)
        ? parsed.completedFrontendIds
        : [],
      designScratchpads:
        parsed.designScratchpads && typeof parsed.designScratchpads === 'object'
          ? parsed.designScratchpads
          : {},
      quizBestScores:
        parsed.quizBestScores && typeof parsed.quizBestScores === 'object'
          ? parsed.quizBestScores
          : {},
    };
  } catch {
    return DEFAULT_SUITE_PROGRESS;
  }
}

function toggleId(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

export default function App() {
  const [questions, setQuestions] = useState<Question[]>(BUILTIN_QUESTIONS);
  const [userState, setUserState] = useState<UserState>(DEFAULT_USER_STATE);
  const [suiteProgress, setSuiteProgress] = useState<SuiteProgress>(() =>
    loadSuiteProgress(),
  );
  const [activeTrack, setActiveTrack] = useState<ProductTrackId>('algorithms');
  const [activeTab, setActiveTab] = useState<NavTab>('questions');
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(
    null,
  );
  const [activeAssessment, setActiveAssessment] =
    useState<ActiveAssessmentSession | null>(null);
  const [assessmentSummary, setAssessmentSummary] = useState<{
    assessment: Assessment;
    passedIds: string[];
    scorePercent: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  const saveTimerRef = useRef<number | null>(null);

  // Persist suite progress
  useEffect(() => {
    try {
      window.localStorage.setItem(
        SUITE_PROGRESS_KEY,
        JSON.stringify(suiteProgress),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [suiteProgress]);

  // Hydrate questions & user state from backend API (with localStorage fallback)
  useEffect(() => {
    let mounted = true;
    Promise.all([fetchQuestions(), fetchUserState()])
      .then(([qs, st]) => {
        if (!mounted) return;
        if (qs.length > 0) {
          setQuestions(qs);
        }
        setUserState(st);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Persist user state with lightweight debounce
  const persistState = useCallback((next: UserState) => {
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      saveUserState(next).catch(() => {
        // Fallback already handled inside api.ts
      });
    }, 350);
  }, []);

  const updateState = useCallback(
    (updater: (prev: UserState) => UserState) => {
      setUserState((prev) => {
        const next = updater(prev);
        persistState(next);
        return next;
      });
    },
    [persistState],
  );

  const selectedQuestion = useMemo(
    () => questions.find((q) => q.id === selectedQuestionId) ?? null,
    [questions, selectedQuestionId],
  );

  const solvedCount = useMemo(() => {
    return questions.filter(
      (q) => userState.progress[q.id]?.status === 'completed',
    ).length;
  }, [questions, userState.progress]);

  const trackSummaries: TrackProgressSummary[] = useMemo(() => {
    const algoSummary: TrackProgressSummary = {
      id: 'algorithms',
      name: 'Algorithms & Data Structures',
      completedItems: solvedCount,
      totalItems: questions.length,
    };

    const others: TrackProgressSummary[] = SPECIALIZED_TRACKS.map((track) => {
      const lessonIds = new Set(track.lessons.map((l) => l.id));
      const designIds = new Set(track.designQuestions.map((d) => d.id));
      const feIds = new Set((track.frontendChallenges ?? []).map((f) => f.id));

      const completedLessons = suiteProgress.completedLessonIds.filter((id) =>
        lessonIds.has(id),
      ).length;
      const completedDesigns = suiteProgress.completedDesignIds.filter((id) =>
        designIds.has(id),
      ).length;
      const completedFe = suiteProgress.completedFrontendIds.filter((id) =>
        feIds.has(id),
      ).length;

      return {
        id: track.id,
        name: track.name,
        completedItems: completedLessons + completedDesigns + completedFe,
        totalItems: lessonIds.size + designIds.size + feIds.size,
        quizBestScore: suiteProgress.quizBestScores[track.id],
      };
    });

    return [algoSummary, ...others];
  }, [questions.length, solvedCount, suiteProgress]);

  const getQuestionProgress = useCallback(
    (qId: string): QuestionProgress => {
      return (
        userState.progress[qId] ?? {
          status: 'unsolved',
          savedCode: {},
          scratchpad: '',
          lastLanguage: userState.preferredLanguage,
          attempts: 0,
        }
      );
    },
    [userState.progress, userState.preferredLanguage],
  );

  const handleUpdateProgress = useCallback(
    (questionId: string, patch: Partial<QuestionProgress>) => {
      updateState((prev) => {
        const current = prev.progress[questionId] ?? {
          status: 'unsolved' as const,
          savedCode: {},
          scratchpad: '',
          lastLanguage: prev.preferredLanguage,
          attempts: 0,
        };
        const merged: QuestionProgress = {
          ...current,
          ...patch,
          savedCode: patch.savedCode
            ? { ...current.savedCode, ...patch.savedCode }
            : current.savedCode,
        };
        return {
          ...prev,
          preferredLanguage: patch.lastLanguage ?? prev.preferredLanguage,
          progress: {
            ...prev.progress,
            [questionId]: merged,
          },
        };
      });
    },
    [updateState],
  );

  const handleRunCode = useCallback(
    async (req: RunCodeRequest): Promise<RunCodeResponse> => {
      const targetQuestion = questions.find((q) => q.id === req.questionId);
      const res = await runCode(req, targetQuestion);
      if (req.mode === 'submit' && res.passedAll && activeAssessment) {
        setActiveAssessment((prev) => {
          if (!prev) return null;
          if (
            prev.assessment.questionIds.includes(req.questionId) &&
            !prev.passedQuestionIds.includes(req.questionId)
          ) {
            return {
              ...prev,
              passedQuestionIds: [...prev.passedQuestionIds, req.questionId],
            };
          }
          return prev;
        });
      }
      return res;
    },
    [activeAssessment, questions],
  );

  const handlePickRandom = useCallback(() => {
    if (questions.length === 0) return;
    const unsolved = questions.filter(
      (q) => userState.progress[q.id]?.status !== 'completed',
    );
    const pool = unsolved.length > 0 ? unsolved : questions;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setActiveAssessment(null);
    setActiveTrack('algorithms');
    setSelectedQuestionId(pick.id);
    setActiveTab('questions');
  }, [questions, userState.progress]);

  const handleNavigate = useCallback((tab: NavTab) => {
    setSelectedQuestionId(null);
    setActiveAssessment(null);
    if (tab === 'questions' || tab === 'crash-course' || tab === 'assessments') {
      setActiveTrack('algorithms');
    }
    setActiveTab(tab);
  }, []);

  const handleSelectTrack = useCallback((trackId: ProductTrackId) => {
    setSelectedQuestionId(null);
    setActiveAssessment(null);
    setActiveTrack(trackId);
    setActiveTab('questions');
  }, []);

  const handleStartAssessment = useCallback((assessment: Assessment) => {
    const firstId = assessment.questionIds[0];
    if (!firstId) return;
    setAssessmentSummary(null);
    setActiveTrack('algorithms');
    setActiveAssessment({
      assessment,
      startedAt: new Date().toISOString(),
      passedQuestionIds: [],
    });
    setSelectedQuestionId(firstId);
    setActiveTab('assessments');
  }, []);

  const handleFinishAssessment = useCallback(() => {
    if (!activeAssessment) return;
    const total = activeAssessment.assessment.questionIds.length || 1;
    const passedIds = activeAssessment.passedQuestionIds;
    const scorePercent = Math.round((passedIds.length / total) * 100);

    const attempt: AssessmentAttempt = {
      assessmentId: activeAssessment.assessment.id,
      startedAt: activeAssessment.startedAt,
      completedAt: new Date().toISOString(),
      passedQuestionIds: passedIds,
      scorePercent,
    };

    updateState((prev) => ({
      ...prev,
      assessmentAttempts: [attempt, ...prev.assessmentAttempts],
    }));

    setAssessmentSummary({
      assessment: activeAssessment.assessment,
      passedIds,
      scorePercent,
    });
    setActiveAssessment(null);
    setSelectedQuestionId(null);
    setActiveTab('assessments');
  }, [activeAssessment, updateState]);

  const handleSaveQuestion = useCallback(
    async (q: Question, isNew: boolean) => {
      const saved = isNew
        ? await saveCustomQuestion(q)
        : await updateQuestion(q.id, q);
      setQuestions((prev) => {
        const exists = prev.some((item) => item.id === saved.id);
        return exists
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [...prev, saved];
      });
    },
    [],
  );

  const handleDeleteQuestion = useCallback(async (id: string) => {
    await deleteCustomQuestion(id);
    setQuestions((prev) => prev.filter((q) => q.id !== id));
    setSelectedQuestionId((curr) => (curr === id ? null : curr));
  }, []);

  const handleToggleLesson = useCallback((id: string) => {
    setSuiteProgress((prev) => ({
      ...prev,
      completedLessonIds: toggleId(prev.completedLessonIds, id),
    }));
  }, []);

  const handleToggleDesign = useCallback((id: string) => {
    setSuiteProgress((prev) => ({
      ...prev,
      completedDesignIds: toggleId(prev.completedDesignIds, id),
    }));
  }, []);

  const handleToggleFrontend = useCallback((id: string) => {
    setSuiteProgress((prev) => ({
      ...prev,
      completedFrontendIds: toggleId(prev.completedFrontendIds, id),
    }));
  }, []);

  const handleChangeDesignScratchpad = useCallback(
    (id: string, text: string) => {
      setSuiteProgress((prev) => ({
        ...prev,
        designScratchpads: {
          ...prev.designScratchpads,
          [id]: text,
        },
      }));
    },
    [],
  );

  const handleRecordQuizScore = useCallback(
    (trackId: string, scorePercent: number) => {
      setSuiteProgress((prev) => {
        const currentBest = prev.quizBestScores[trackId] ?? -1;
        return {
          ...prev,
          quizBestScores: {
            ...prev.quizBestScores,
            [trackId]: Math.max(currentBest, scorePercent),
          },
        };
      });
    },
    [],
  );

  if (loading && questions.length === 0) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center text-slate-600 text-sm">
        Loading AlgoForge...
      </div>
    );
  }

  // Full-bleed coding workspace view
  if (selectedQuestion) {
    const assessmentBanner = activeAssessment ? (
      <AssessmentBanner
        assessment={activeAssessment.assessment}
        questions={questions}
        currentQuestionId={selectedQuestion.id}
        passedQuestionIds={activeAssessment.passedQuestionIds}
        startedAt={activeAssessment.startedAt}
        onSelectQuestion={(qId) => setSelectedQuestionId(qId)}
        onFinishAssessment={handleFinishAssessment}
      />
    ) : undefined;

    return (
      <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#f8fafc]">
        <WorkspaceView
          question={selectedQuestion}
          progress={getQuestionProgress(selectedQuestion.id)}
          allQuestions={questions}
          layoutMode={userState.layoutMode}
          fontSize={userState.editorFontSize}
          onChangeLayout={(mode) =>
            updateState((prev) => ({ ...prev, layoutMode: mode }))
          }
          onChangeFontSize={(size) =>
            updateState((prev) => ({ ...prev, editorFontSize: size }))
          }
          onUpdateProgress={handleUpdateProgress}
          onRunCode={handleRunCode}
          onSelectQuestion={(id) => setSelectedQuestionId(id)}
          onBack={() => {
            if (activeAssessment) {
              handleFinishAssessment();
            } else {
              setSelectedQuestionId(null);
            }
          }}
          assessmentBanner={assessmentBanner}
        />
      </div>
    );
  }

  const activeSpecializedTrack =
    activeTrack !== 'algorithms' ? TRACK_BY_ID[activeTrack] : null;

  return (
    <div className="min-h-screen af-canvas text-slate-900 flex flex-col">
      <Navbar
        activeTab={activeTab}
        onNavigate={handleNavigate}
        solvedCount={solvedCount}
        totalCount={questions.length}
        onPickRandom={handlePickRandom}
        activeTrack={activeTrack}
        onSelectTrack={handleSelectTrack}
      />

      <main className="flex-1">
        {assessmentSummary && activeTab === 'assessments' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            <div className="rounded-lg border border-blue-200 bg-blue-50 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-blue-700 font-semibold">
                  Assessment Completed
                </p>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">
                  {assessmentSummary.assessment.title}:{' '}
                  <span className="text-emerald-700">
                    {assessmentSummary.scorePercent}%
                  </span>{' '}
                  ({assessmentSummary.passedIds.length}/
                  {assessmentSummary.assessment.questionIds.length} passed)
                </h3>
              </div>
              <button
                onClick={() => setAssessmentSummary(null)}
                className="px-3 py-1.5 rounded-md text-xs font-medium bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 transition-colors cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {activeTab === 'studio' ? (
          <QuestionStudio
            questions={questions}
            onSaveQuestion={handleSaveQuestion}
            onDeleteQuestion={handleDeleteQuestion}
            onOpenInWorkspace={(id) => {
              setActiveAssessment(null);
              setActiveTrack('algorithms');
              setSelectedQuestionId(id);
            }}
          />
        ) : activeTab === 'certificates' ? (
          <CertificatesView
            trackSummaries={trackSummaries}
            behavioralTopics={BEHAVIORAL_TOPICS}
            onOpenTrack={handleSelectTrack}
          />
        ) : activeSpecializedTrack ? (
          <TrackHubView
            key={activeSpecializedTrack.id}
            track={activeSpecializedTrack}
            suiteProgress={suiteProgress}
            onToggleLesson={handleToggleLesson}
            onToggleDesign={handleToggleDesign}
            onToggleFrontend={handleToggleFrontend}
            onChangeDesignScratchpad={handleChangeDesignScratchpad}
            onRecordQuizScore={handleRecordQuizScore}
          />
        ) : activeTab === 'questions' ? (
          <QuestionsLibrary
            questions={questions}
            progress={userState.progress}
            onSelectQuestion={(id) => setSelectedQuestionId(id)}
            onPickRandom={handlePickRandom}
            onOpenStudio={() => setActiveTab('studio')}
          />
        ) : activeTab === 'crash-course' ? (
          <CrashCourseView lessons={CRASH_COURSE_LESSONS} />
        ) : (
          <AssessmentsView
            assessments={CURATED_ASSESSMENTS}
            questions={questions}
            attempts={userState.assessmentAttempts}
            onStartAssessment={handleStartAssessment}
          />
        )}
      </main>
    </div>
  );
}
