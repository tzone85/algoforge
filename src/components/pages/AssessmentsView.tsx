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
    text: string;
    bg: string;
    border: string;
    topGlow: string;
    dot: string;
    ringStroke: string;
  }
> = {
  Beginner: {
    text: 'text-emerald-300',
    bg: 'bg-emerald-500/12',
    border: 'border-emerald-500/25',
    topGlow: 'from-emerald-400/75 via-teal-400/35 to-transparent',
    dot: 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]',
    ringStroke: '#34d399',
  },
  Intermediate: {
    text: 'text-sky-300',
    bg: 'bg-sky-500/12',
    border: 'border-sky-500/25',
    topGlow: 'from-sky-400/75 via-indigo-400/35 to-transparent',
    dot: 'bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.75)]',
    ringStroke: '#38bdf8',
  },
  Advanced: {
    text: 'text-rose-300',
    bg: 'bg-rose-500/12',
    border: 'border-rose-500/25',
    topGlow: 'from-rose-400/75 via-orange-400/35 to-transparent',
    dot: 'bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.75)]',
    ringStroke: '#fb7185',
  },
  'Onsite Simulation': {
    text: 'text-violet-300',
    bg: 'bg-violet-500/12',
    border: 'border-violet-500/25',
    topGlow: 'from-violet-400/75 via-fuchsia-400/35 to-transparent',
    dot: 'bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.75)]',
    ringStroke: '#a78bfa',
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
    <div className="w-full bg-[#04111f]/95 backdrop-blur-md border-b border-white/[0.08] px-4 py-2 flex flex-wrap items-center justify-between gap-3 shadow-[0_6px_24px_-12px_rgba(0,0,0,0.75)]">
      {/* Left: Assessment Title & Live Countdown */}
      <div className="flex items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide px-2.5 py-1 rounded-lg bg-indigo-500/12 text-indigo-200 border border-indigo-400/25">
          <Timer className="w-3.5 h-3.5 text-indigo-300" />
          <span>{assessment.title}</span>
        </span>

        <div
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-mono text-xs font-bold tabular-nums border ${
            isCritical
              ? 'bg-rose-500/15 text-rose-300 border-rose-500/45 animate-pulse shadow-[0_0_12px_rgba(244,63,94,0.25)]'
              : isWarning
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                : 'bg-[#030e1a] text-slate-100 border-white/[0.08]'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>
            {remainingSec === 0 ? "Time's Up" : formatCountdown(remainingSec)}
          </span>
        </div>
      </div>

      {/* Center: Question Switcher Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-[#030e1a]/90 border border-white/[0.06] overflow-x-auto no-scrollbar">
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
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap tabular-nums ${
                isCurrent
                  ? 'bg-gradient-to-b from-indigo-500 to-[#5661d6] text-white border-indigo-300/30 shadow-[0_4px_12px_-4px_rgba(99,102,241,0.75)]'
                  : isPassed
                    ? 'bg-emerald-500/12 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20'
                    : 'bg-transparent text-slate-400 border-transparent hover:text-slate-100 hover:bg-white/[0.05]'
              }`}
            >
              {isPassed && (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
              )}
              <span>Q{idx + 1}</span>
              {q && (
                <span className="hidden xl:inline max-w-[120px] truncate opacity-85">
                  · {q.title}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Right: Progress & Finish CTA */}
      <div className="flex items-center gap-3">
        <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#030e1a] border border-white/[0.08] text-xs font-mono text-slate-400 tabular-nums">
          <strong className="text-white">{passedSet.size}</strong>
          <span>/</span>
          <span>{assessment.questionIds.length} Passed</span>
        </span>
        <button
          type="button"
          onClick={onFinishAssessment}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-gradient-to-b from-rose-500 to-rose-600 hover:from-rose-400 hover:to-rose-500 border border-rose-300/25 shadow-[0_6px_16px_-6px_rgba(244,63,94,0.65),inset_0_1px_0_rgba(255,255,255,0.18)] transition-all active:scale-[0.98] cursor-pointer"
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

  const miniRingRadius = 15;
  const miniRingCircumference = 2 * Math.PI * miniRingRadius;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl af-card af-grid-bg p-6 sm:p-8">
        <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-indigo-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-sky-500/10 blur-3xl" />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-indigo-300 bg-indigo-500/12 border border-indigo-400/25 px-3 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Timed Technical Simulations</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Coding Interview{' '}
              <span className="bg-gradient-to-r from-indigo-300 via-sky-300 to-emerald-300 bg-clip-text text-transparent">
                Assessments
              </span>
            </h1>
            <p className="text-sm sm:text-[15px] text-slate-300/90 leading-relaxed">
              Test your problem-solving speed and accuracy under realistic
              interview time limits. Each assessment bundles curated problems
              with a live countdown timer and automatic test-suite scoring.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="bg-[#04111f]/85 border border-white/[0.08] rounded-2xl px-4 py-3.5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
              <div className="text-2xl font-extrabold text-white tabular-nums">
                {assessments.length}
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mt-1">
                Tracks
              </div>
            </div>
            <div className="bg-[#04111f]/85 border border-white/[0.08] rounded-2xl px-4 py-3.5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
              <div className="text-2xl font-extrabold text-emerald-400 tabular-nums">
                {completedTracks}
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mt-1">
                Attempted
              </div>
            </div>
            <div className="bg-[#04111f]/85 border border-white/[0.08] rounded-2xl px-4 py-3.5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
              <div className="text-2xl font-extrabold text-indigo-300 tabular-nums">
                {completedTracks > 0 ? `${averageBestScore}%` : '—'}
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mt-1">
                Avg Best
              </div>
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
          const scoreOffset = record
            ? miniRingCircumference -
              (record.bestScore / 100) * miniRingCircumference
            : miniRingCircumference;

          return (
            <div
              key={assessment.id}
              className="relative overflow-hidden af-card af-card-hover rounded-2xl p-6 flex flex-col justify-between gap-5"
            >
              {/* Top Difficulty Accent Line */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${style.topGlow}`}
              />

              <div className="space-y-4">
                {/* Badges Row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${style.bg} ${style.text} ${style.border}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                    {assessment.difficulty}
                  </span>

                  <div className="flex items-center gap-2 text-xs font-mono text-slate-300 tabular-nums">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#04111f]/85 border border-white/[0.08]">
                      <Clock className="w-3.5 h-3.5 text-indigo-300" />
                      {assessment.durationMinutes} min
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#04111f]/85 border border-white/[0.08]">
                      <Layers className="w-3.5 h-3.5 text-sky-300" />
                      {assessment.questionIds.length} Questions
                    </span>
                  </div>
                </div>

                {/* Title & Description */}
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    {assessment.title}
                  </h2>
                  <p className="text-xs font-semibold text-indigo-300/95 mt-0.5">
                    {assessment.subtitle}
                  </p>
                  <p className="text-sm text-slate-300/90 leading-relaxed mt-2.5">
                    {assessment.description}
                  </p>
                </div>

                {/* Included Categories */}
                {categories.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Included Topics
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {categories.map((cat) => (
                        <span
                          key={cat}
                          className="text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-white/[0.04] text-slate-300 border border-white/[0.08]"
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Best Score Ring/Pill & Gradient CTA */}
              <div className="space-y-4 pt-4 border-t border-white/[0.08]">
                <div className="flex items-center justify-between gap-3">
                  {record ? (
                    <>
                      <div className="flex items-center gap-3">
                        <div className="relative w-10 h-10 shrink-0 flex items-center justify-center">
                          <svg
                            className="w-10 h-10 -rotate-90"
                            viewBox="0 0 38 38"
                          >
                            <circle
                              cx="19"
                              cy="19"
                              r={miniRingRadius}
                              fill="none"
                              stroke="rgba(148,163,184,0.14)"
                              strokeWidth="3.5"
                            />
                            <circle
                              cx="19"
                              cy="19"
                              r={miniRingRadius}
                              fill="none"
                              stroke={style.ringStroke}
                              strokeWidth="3.5"
                              strokeLinecap="round"
                              strokeDasharray={miniRingCircumference}
                              strokeDashoffset={scoreOffset}
                              className="transition-all duration-500"
                            />
                          </svg>
                          <span className="absolute text-[10px] font-mono font-bold text-white tabular-nums">
                            {record.bestScore}
                          </span>
                        </div>

                        <div>
                          <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                            Best Score
                          </div>
                          <div className="flex items-center gap-1.5 text-sm font-bold text-white font-mono tabular-nums">
                            <Trophy className="w-3.5 h-3.5 text-amber-400" />
                            <span>{record.bestScore}%</span>
                          </div>
                        </div>
                      </div>

                      <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-[#04111f]/85 border border-white/[0.08] text-slate-300 tabular-nums">
                        {record.count}{' '}
                        {record.count === 1 ? 'attempt' : 'attempts'}
                      </span>
                    </>
                  ) : (
                    <div className="flex items-center justify-between w-full">
                      <span className="inline-flex items-center gap-2 text-xs text-slate-400">
                        <span className="w-7 h-7 rounded-lg bg-[#04111f]/85 border border-white/[0.08] flex items-center justify-center">
                          <Award className="w-3.5 h-3.5 text-slate-500" />
                        </span>
                        <span>Not attempted yet</span>
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/[0.04] border border-white/[0.08] text-slate-400">
                        Ready
                      </span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onStartAssessment(assessment)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-b from-indigo-500 to-[#5661d6] hover:from-indigo-400 hover:to-[#626ee3] border border-indigo-300/25 shadow-[0_8px_22px_-6px_rgba(99,102,241,0.6),inset_0_1px_0_rgba(255,255,255,0.22)] active:scale-[0.98] transition-all cursor-pointer"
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
        <section className="af-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-bold text-white flex items-center gap-2.5 tracking-tight">
              <span className="w-8 h-8 rounded-lg bg-amber-500/12 border border-amber-400/25 flex items-center justify-center">
                <Trophy className="w-4 h-4 text-amber-400" />
              </span>
              <span>Recent Assessment History</span>
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono text-slate-400 bg-[#04111f]/85 border border-white/[0.08] tabular-nums">
              {attempts.length} {attempts.length === 1 ? 'run' : 'runs'}
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl bg-[#04111f]/85 border border-white/[0.08]">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#030e1a] text-[11px] uppercase tracking-wider text-slate-400 border-b border-white/[0.08]">
                  <th className="py-3 px-4 font-semibold">Assessment</th>
                  <th className="py-3 px-4 font-semibold">Date</th>
                  <th className="py-3 px-4 font-semibold">Passed</th>
                  <th className="py-3 px-4 font-semibold">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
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
                      : '—';

                    return (
                      <tr
                        key={`${att.assessmentId}-${att.startedAt}-${idx}`}
                        className="hover:bg-white/[0.03] transition-colors"
                      >
                        <td className="py-3 px-4 font-medium text-white">
                          {meta?.title ?? att.assessmentId}
                        </td>
                        <td className="py-3 px-4 text-slate-400 font-mono text-xs tabular-nums">
                          {formattedDate}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-slate-300 tabular-nums">
                          {att.passedQuestionIds.length} / {totalQ || '?'}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center font-mono text-xs font-bold tabular-nums px-2.5 py-0.5 rounded-md border ${
                              att.scorePercent >= 75
                                ? 'bg-emerald-500/12 text-emerald-300 border-emerald-500/30'
                                : att.scorePercent >= 50
                                  ? 'bg-amber-500/12 text-amber-300 border-amber-500/30'
                                  : 'bg-rose-500/12 text-rose-300 border-rose-500/30'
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
