import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Flag,
  Layers,
  Play,
  RotateCcw,
  ShieldCheck,
  Timer,
  Trophy,
} from 'lucide-react';
import type {
  Assessment,
  AssessmentAttempt,
  Question,
} from '../../shared/types';

export interface AssessmentsViewProps {
  assessments: Assessment[];
  questions: Question[];
  attempts: AssessmentAttempt[];
  onStartAssessment: (assessment: Assessment) => void;
}

export interface AssessmentBannerProps {
  assessment: Assessment;
  questions: Question[];
  currentQuestionId: string;
  passedQuestionIds: string[];
  startedAt: string;
  onSelectQuestion: (questionId: string) => void;
  onFinishAssessment: () => void;
}

const ASSESSMENT_DIFFICULTY_STYLES: Record<
  Assessment['difficulty'],
  {
    badge: string;
    dot: string;
    bar: string;
  }
> = {
  Beginner: {
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-600',
    bar: 'bg-emerald-600',
  },
  Intermediate: {
    badge: 'bg-blue-50 text-blue-800 border-blue-200',
    dot: 'bg-blue-600',
    bar: 'bg-blue-600',
  },
  Advanced: {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-600',
    bar: 'bg-amber-600',
  },
  'Onsite Simulation': {
    badge: 'bg-rose-50 text-rose-800 border-rose-200',
    dot: 'bg-rose-600',
    bar: 'bg-rose-600',
  },
};

function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(
      2,
      '0',
    )}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const AssessmentBanner: React.FC<AssessmentBannerProps> = ({
  assessment,
  questions,
  currentQuestionId,
  passedQuestionIds,
  startedAt,
  onSelectQuestion,
  onFinishAssessment,
}) => {
  const computeRemaining = () => {
    const startMs = Date.parse(startedAt);
    const elapsedSec = Number.isFinite(startMs)
      ? Math.floor((Date.now() - startMs) / 1000)
      : 0;
    return Math.max(0, assessment.durationMinutes * 60 - elapsedSec);
  };

  const [remainingSec, setRemainingSec] = useState<number>(computeRemaining);

  useEffect(() => {
    setRemainingSec(computeRemaining());
    const timer = window.setInterval(() => {
      setRemainingSec(computeRemaining());
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startedAt, assessment.durationMinutes]);

  const questionMap = useMemo(
    () => new Map(questions.map((q) => [q.id, q])),
    [questions],
  );

  const passedSet = useMemo(
    () => new Set(passedQuestionIds),
    [passedQuestionIds],
  );

  const isCritical = remainingSec <= 120;
  const isWarning = remainingSec > 120 && remainingSec <= 600;

  return (
    <div className="w-full bg-blue-50 border-b border-blue-200 text-slate-900 px-4 py-2 flex flex-wrap items-center justify-between gap-3">
      {/* Left: Assessment Title & Live Countdown */}
      <div className="flex items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-md bg-white text-blue-800 border border-blue-200">
          <Timer className="w-3.5 h-3.5 text-blue-700" />
          <span>{assessment.title}</span>
        </span>

        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-mono text-xs font-bold tabular-nums border ${
            isCritical
              ? 'bg-rose-50 text-rose-800 border-rose-300'
              : isWarning
                ? 'bg-amber-50 text-amber-800 border-amber-300'
                : 'bg-white text-slate-900 border-slate-300'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>
            {remainingSec === 0 ? "Time's Up" : formatCountdown(remainingSec)}
          </span>
        </div>
      </div>

      {/* Center: Question Switcher Tabs */}
      <div className="flex items-center gap-1 p-0.5 rounded-md bg-white border border-blue-200 overflow-x-auto no-scrollbar">
        {assessment.questionIds.map((qId, idx) => {
          const q = questionMap.get(qId);
          const isCurrent = qId === currentQuestionId;
          const isPassed = passedSet.has(qId);

          return (
            <button
              key={qId}
              type="button"
              onClick={() => onSelectQuestion(qId)}
              title={q?.title ?? `Question ${idx + 1}`}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                isCurrent
                  ? 'bg-blue-700 text-white border-blue-700 font-semibold'
                  : isPassed
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100/70'
                    : 'bg-transparent text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {isPassed && (
                <CheckCircle2
                  className={`w-3.5 h-3.5 ${
                    isCurrent ? 'text-white' : 'text-emerald-600'
                  }`}
                />
              )}
              <span>Q{idx + 1}</span>
              {q && (
                <span className="hidden xl:inline max-w-[120px] truncate opacity-90">
                  : {q.title}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Right: Progress & Finish CTA */}
      <div className="flex items-center gap-2.5">
        <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-blue-200 text-xs font-mono text-slate-600 tabular-nums">
          <strong className="text-slate-900">{passedSet.size}</strong>
          <span>/</span>
          <span>{assessment.questionIds.length} Passed</span>
        </span>
        <button
          type="button"
          onClick={onFinishAssessment}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 transition-colors cursor-pointer"
        >
          <Flag className="w-3.5 h-3.5" />
          <span>Finish Assessment</span>
        </button>
      </div>
    </div>
  );
};

export const AssessmentsView: React.FC<AssessmentsViewProps> = ({
  assessments,
  questions,
  attempts,
  onStartAssessment,
}) => {
  const questionMap = useMemo(
    () => new Map(questions.map((q) => [q.id, q])),
    [questions],
  );

  const bestAttemptByAssessment = useMemo(() => {
    const map = new Map<
      string,
      { bestScore: number; count: number; lastDate?: string }
    >();
    for (const att of attempts) {
      const existing = map.get(att.assessmentId);
      if (!existing) {
        map.set(att.assessmentId, {
          bestScore: att.scorePercent,
          count: 1,
          lastDate: att.completedAt ?? att.startedAt,
        });
      } else {
        existing.count += 1;
        if (att.scorePercent > existing.bestScore) {
          existing.bestScore = att.scorePercent;
        }
        const dateCandidate = att.completedAt ?? att.startedAt;
        if (
          dateCandidate &&
          (!existing.lastDate || dateCandidate > existing.lastDate)
        ) {
          existing.lastDate = dateCandidate;
        }
      }
    }
    return map;
  }, [attempts]);

  const completedTracks = bestAttemptByAssessment.size;
  const averageBestScore = useMemo(() => {
    if (bestAttemptByAssessment.size === 0) return 0;
    let sum = 0;
    for (const val of bestAttemptByAssessment.values()) {
      sum += val.bestScore;
    }
    return Math.round(sum / bestAttemptByAssessment.size);
  }, [bestAttemptByAssessment]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
      {/* Page Header & Summary Metrics */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-slate-200 pb-5">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-800 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-700" />
            <span>Timed Technical Simulations</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Coding Interview Assessments
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Test your problem-solving speed and accuracy under realistic
            interview time limits. Each assessment bundles curated problems with
            a live countdown timer and automatic test-suite scoring.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 shrink-0">
          <div className="af-card rounded-lg px-4 py-3 text-center min-w-[100px]">
            <div className="text-2xl font-bold text-slate-900 tabular-nums">
              {assessments.length}
            </div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mt-0.5">
              Tracks
            </div>
          </div>
          <div className="af-card rounded-lg px-4 py-3 text-center min-w-[100px]">
            <div className="text-2xl font-bold text-emerald-700 tabular-nums">
              {completedTracks}
            </div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mt-0.5">
              Attempted
            </div>
          </div>
          <div className="af-card rounded-lg px-4 py-3 text-center min-w-[100px]">
            <div className="text-2xl font-bold text-blue-700 tabular-nums">
              {completedTracks > 0 ? `${averageBestScore}%` : 'N/A'}
            </div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mt-0.5">
              Avg Best
            </div>
          </div>
        </div>
      </section>

      {/* Assessment Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {assessments.map((assessment) => {
          const style = ASSESSMENT_DIFFICULTY_STYLES[assessment.difficulty];
          const includedQuestions = assessment.questionIds
            .map((id) => questionMap.get(id))
            .filter((q): q is Question => Boolean(q));
          const categories = Array.from(
            new Set(includedQuestions.map((q) => q.category)),
          );
          const record = bestAttemptByAssessment.get(assessment.id);

          return (
            <div
              key={assessment.id}
              className="af-card af-card-hover rounded-lg p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                {/* Badges Row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-medium border ${style.badge}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                    {assessment.difficulty}
                  </span>

                  <div className="flex items-center gap-2 text-xs font-mono text-slate-600 tabular-nums">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-50 border border-slate-200">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      {assessment.durationMinutes} min
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-50 border border-slate-200">
                      <Layers className="w-3.5 h-3.5 text-slate-500" />
                      {assessment.questionIds.length} Questions
                    </span>
                  </div>
                </div>

                {/* Title & Description */}
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                    {assessment.title}
                  </h2>
                  <p className="text-xs font-semibold text-blue-700 mt-0.5">
                    {assessment.subtitle}
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed mt-2">
                    {assessment.description}
                  </p>
                </div>

                {/* Included Categories */}
                {categories.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Included Topics
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {categories.map((cat) => (
                        <span
                          key={cat}
                          className="text-xs font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200"
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Best Score & Primary CTA */}
              <div className="space-y-4 pt-4 border-t border-slate-200">
                {record ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-amber-600" />
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Best Score
                        </span>
                        <span className="text-sm font-bold text-slate-900 font-mono tabular-nums">
                          {record.bestScore}%
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-xs font-mono font-medium bg-slate-100 border border-slate-200 text-slate-700 tabular-nums">
                        {record.count}{' '}
                        {record.count === 1 ? 'attempt' : 'attempts'}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${style.bar} transition-all duration-300`}
                        style={{ width: `${record.bestScore}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between w-full">
                    <span className="inline-flex items-center gap-2 text-xs text-slate-600">
                      <span className="w-6 h-6 rounded bg-slate-100 border border-slate-200 flex items-center justify-center">
                        <Award className="w-3.5 h-3.5 text-slate-500" />
                      </span>
                      <span>Not attempted yet</span>
                    </span>
                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-100 border border-slate-200 text-slate-600">
                      Ready
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onStartAssessment(assessment)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 transition-colors cursor-pointer"
                >
                  {record ? (
                    <>
                      <RotateCcw className="w-4 h-4" />
                      <span>Retake Assessment</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      <span>Start Assessment</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Recent Attempts Table */}
      {attempts.length > 0 && (
        <section className="af-card rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-600" />
              <span>Recent Assessment History</span>
            </h2>
            <span className="px-2 py-0.5 rounded text-xs font-mono text-slate-600 bg-white border border-slate-200 tabular-nums">
              {attempts.length} {attempts.length === 1 ? 'run' : 'runs'}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50/70 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                  <th className="py-2.5 px-5 font-semibold">Assessment</th>
                  <th className="py-2.5 px-5 font-semibold">Date</th>
                  <th className="py-2.5 px-5 font-semibold">Passed</th>
                  <th className="py-2.5 px-5 font-semibold">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {[...attempts]
                  .reverse()
                  .slice(0, 8)
                  .map((att, idx) => {
                    const meta = assessments.find(
                      (a) => a.id === att.assessmentId,
                    );
                    const totalQ = meta?.questionIds.length ?? 0;
                    const dateStr = att.completedAt ?? att.startedAt;
                    const formattedDate = dateStr
                      ? new Date(dateStr).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'N/A';

                    return (
                      <tr
                        key={`${att.assessmentId}-${att.startedAt}-${idx}`}
                        className="hover:bg-slate-50 transition-colors"
                      >
                        <td className="py-3 px-5 font-medium text-slate-900">
                          {meta?.title ?? att.assessmentId}
                        </td>
                        <td className="py-3 px-5 text-slate-600 font-mono text-xs tabular-nums">
                          {formattedDate}
                        </td>
                        <td className="py-3 px-5 font-mono text-xs text-slate-700 tabular-nums">
                          {att.passedQuestionIds.length} / {totalQ || '?'}
                        </td>
                        <td className="py-3 px-5">
                          <span
                            className={`inline-flex items-center font-mono text-xs font-semibold tabular-nums px-2 py-0.5 rounded border ${
                              att.scorePercent >= 75
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : att.scorePercent >= 50
                                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                                  : 'bg-rose-50 text-rose-800 border-rose-200'
                            }`}
                          >
                            {att.scorePercent}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};

export default AssessmentsView;
