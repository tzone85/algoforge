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
  { text: string; bg: string; border: string; accent: string }
> = {
  Beginner: {
    text: 'text-emerald-300',
    bg: 'bg-emerald-500/15',
    border: 'border-emerald-500/35',
    accent: 'from-emerald-500/20 to-transparent',
  },
  Intermediate: {
    text: 'text-sky-300',
    bg: 'bg-sky-500/15',
    border: 'border-sky-500/35',
    accent: 'from-sky-500/20 to-transparent',
  },
  Advanced: {
    text: 'text-rose-300',
    bg: 'bg-rose-500/15',
    border: 'border-rose-500/35',
    accent: 'from-rose-500/20 to-transparent',
  },
  'Onsite Simulation': {
    text: 'text-violet-300',
    bg: 'bg-violet-500/15',
    border: 'border-violet-500/35',
    accent: 'from-violet-500/20 to-transparent',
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
    <div className="w-full bg-[#091d34] border-b border-[#626ee3]/45 px-4 py-2 flex flex-wrap items-center justify-between gap-3">
      {/* Left: Assessment Title & Live Countdown */}
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#626ee3]/20 text-[#a5b4fc] border border-[#626ee3]/40">
          <Timer className="w-3.5 h-3.5" />
          {assessment.title}
        </span>

        <div
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md font-mono text-sm font-bold border ${
            isCritical
              ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 animate-pulse'
              : isWarning
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-[#001528] text-slate-100 border-slate-700/60'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          {remainingSec === 0 ? "Time's Up" : formatCountdown(remainingSec)}
        </div>
      </div>

      {/* Center: Question Switcher Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto">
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
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                isCurrent
                  ? 'bg-[#626ee3] text-white border-[#818cf8] shadow-sm'
                  : isPassed
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35 hover:bg-emerald-500/25'
                    : 'bg-[#15314b] text-slate-300 border-slate-700/50 hover:text-white hover:border-slate-500'
              }`}
            >
              {isPassed && (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
              )}
              <span>Q{idx + 1}</span>
              {q && (
                <span className="hidden xl:inline max-w-[120px] truncate opacity-90">
                  · {q.title}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Right: Progress & Finish CTA */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-mono text-slate-300 hidden sm:inline">
          <strong className="text-white">{passedSet.size}</strong> /{' '}
          {assessment.questionIds.length} Passed
        </span>
        <button
          type="button"
          onClick={onFinishAssessment}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-rose-600/90 hover:bg-rose-500 transition-colors shadow-sm cursor-pointer"
        >
          <Flag className="w-3.5 h-3.5" />
          Finish Assessment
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-[#15314b] to-[#0a2138] border border-slate-700/50 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-lg shadow-black/20">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#a5b4fc] bg-[#626ee3]/15 border border-[#626ee3]/35 px-3 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" />
            Timed Technical Simulations
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Coding Interview Assessments
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Test your problem-solving speed and accuracy under realistic
            interview time limits. Each assessment bundles curated problems with
            a live countdown timer and automatic test-suite scoring.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 shrink-0">
          <div className="bg-[#001528]/85 border border-slate-700/50 rounded-xl px-4 py-3 text-center">
            <div className="text-xl font-bold text-white">
              {assessments.length}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Tracks</div>
          </div>
          <div className="bg-[#001528]/85 border border-slate-700/50 rounded-xl px-4 py-3 text-center">
            <div className="text-xl font-bold text-emerald-400">
              {completedTracks}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Attempted</div>
          </div>
          <div className="bg-[#001528]/85 border border-slate-700/50 rounded-xl px-4 py-3 text-center">
            <div className="text-xl font-bold text-[#818cf8]">
              {completedTracks > 0 ? `${averageBestScore}%` : '—'}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Avg Best</div>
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
              className="relative overflow-hidden bg-[#15314b]/80 border border-slate-700/50 hover:border-[#626ee3]/70 rounded-2xl p-6 flex flex-col justify-between gap-5 transition-all shadow-md hover:shadow-lg hover:shadow-[#626ee3]/10"
            >
              <div
                className={`pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${style.accent}`}
              />

              <div className="space-y-4">
                {/* Badges Row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${style.bg} ${style.text} ${style.border}`}
                  >
                    {assessment.difficulty}
                  </span>

                  <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#001528] border border-slate-700/50">
                      <Clock className="w-3.5 h-3.5 text-[#818cf8]" />
                      {assessment.durationMinutes} min
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#001528] border border-slate-700/50">
                      <Layers className="w-3.5 h-3.5 text-[#818cf8]" />
                      {assessment.questionIds.length} Questions
                    </span>
                  </div>
                </div>

                {/* Title & Description */}
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    {assessment.title}
                  </h2>
                  <p className="text-xs font-medium text-[#a5b4fc] mt-0.5">
                    {assessment.subtitle}
                  </p>
                  <p className="text-sm text-slate-300 leading-relaxed mt-2.5">
                    {assessment.description}
                  </p>
                </div>

                {/* Included Categories */}
                {categories.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Included Topics
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {categories.map((cat) => (
                        <span
                          key={cat}
                          className="text-xs px-2.5 py-0.5 rounded-full bg-[#001528]/80 text-slate-300 border border-slate-700/50"
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Best Score & Action Button */}
              <div className="space-y-4 pt-4 border-t border-slate-700/40">
                <div className="flex items-center justify-between text-xs">
                  {record ? (
                    <>
                      <span className="inline-flex items-center gap-1.5 text-slate-300">
                        <Trophy className="w-4 h-4 text-amber-400" />
                        Best Score:{' '}
                        <strong className="text-white font-mono">
                          {record.bestScore}%
                        </strong>
                      </span>
                      <span className="text-slate-400">
                        {record.count}{' '}
                        {record.count === 1 ? 'attempt' : 'attempts'}
                      </span>
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-slate-400">
                      <Award className="w-4 h-4 text-slate-500" />
                      Not attempted yet
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onStartAssessment(assessment)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#626ee3] hover:bg-[#7480f0] active:scale-[0.99] transition-all shadow-md shadow-[#626ee3]/25 cursor-pointer"
                >
                  {record ? (
                    <>
                      <RotateCcw className="w-4 h-4" />
                      Retake Assessment
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      Start Assessment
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
        <section className="bg-[#15314b]/60 border border-slate-700/45 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            Recent Assessment History
          </h2>
          <div className="overflow-x-auto rounded-xl border border-slate-700/50">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#001528] text-xs uppercase tracking-wider text-slate-400 border-b border-slate-700/50">
                  <th className="py-2.5 px-4">Assessment</th>
                  <th className="py-2.5 px-4">Date</th>
                  <th className="py-2.5 px-4">Passed</th>
                  <th className="py-2.5 px-4">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/40">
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
                        className="bg-[#02203c]/40 hover:bg-[#1c3d5c]/40"
                      >
                        <td className="py-2.5 px-4 font-medium text-white">
                          {meta?.title ?? att.assessmentId}
                        </td>
                        <td className="py-2.5 px-4 text-slate-400 font-mono text-xs">
                          {formattedDate}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-xs text-slate-300">
                          {att.passedQuestionIds.length} / {totalQ || '?'}
                        </td>
                        <td className="py-2.5 px-4">
                          <span
                            className={`font-mono text-xs font-bold px-2 py-0.5 rounded-md ${
                              att.scorePercent >= 75
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : att.scorePercent >= 50
                                  ? 'bg-amber-500/15 text-amber-300'
                                  : 'bg-rose-500/15 text-rose-300'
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
