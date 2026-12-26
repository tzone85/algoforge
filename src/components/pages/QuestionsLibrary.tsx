import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  Cpu,
  FolderKanban,
  Layers,
  Plus,
  Search,
  Shuffle,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  Difficulty,
  Question,
  QuestionProgress,
  QuestionStatus,
} from '../../shared/types';

export interface QuestionsLibraryProps {
  questions: Question[];
  progress: Record<string, QuestionProgress>;
  onSelectQuestion: (questionId: string) => void;
  onPickRandom: () => void;
  onOpenStudio: () => void;
}

type GroupByMode = 'category' | 'difficulty';
type StatusFilter = 'all' | QuestionStatus;
type DifficultyFilter = 'all' | Difficulty;

const DIFFICULTY_ORDER: Difficulty[] = ['Easy', 'Medium', 'Hard', 'Very Hard'];

const DIFFICULTY_STYLES: Record<
  Difficulty,
  {
    text: string;
    bg: string;
    border: string;
    bar: string;
    dot: string;
    topGlow: string;
    selectedRing: string;
  }
> = {
  Easy: {
    text: 'text-emerald-400',
    bg: 'bg-emerald-500/12',
    border: 'border-emerald-500/25',
    bar: 'from-emerald-400 to-teal-400',
    dot: 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]',
    topGlow: 'from-emerald-400/50 via-emerald-400/10 to-transparent',
    selectedRing: 'border-emerald-400/60 bg-emerald-500/10',
  },
  Medium: {
    text: 'text-sky-400',
    bg: 'bg-sky-500/12',
    border: 'border-sky-500/25',
    bar: 'from-sky-400 to-indigo-400',
    dot: 'bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.75)]',
    topGlow: 'from-sky-400/50 via-sky-400/10 to-transparent',
    selectedRing: 'border-sky-400/60 bg-sky-500/10',
  },
  Hard: {
    text: 'text-rose-400',
    bg: 'bg-rose-500/12',
    border: 'border-rose-500/25',
    bar: 'from-rose-400 to-orange-400',
    dot: 'bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.75)]',
    topGlow: 'from-rose-400/50 via-rose-400/10 to-transparent',
    selectedRing: 'border-rose-400/60 bg-rose-500/10',
  },
  'Very Hard': {
    text: 'text-violet-400',
    bg: 'bg-violet-500/12',
    border: 'border-violet-500/25',
    bar: 'from-violet-400 to-fuchsia-400',
    dot: 'bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.75)]',
    topGlow: 'from-violet-400/50 via-violet-400/10 to-transparent',
    selectedRing: 'border-violet-400/60 bg-violet-500/10',
  },
};

export const QuestionsLibrary: React.FC<QuestionsLibraryProps> = ({
  questions,
  progress,
  onSelectQuestion,
  onPickRandom,
  onOpenStudio,
}) => {
  const [search, setSearch] = useState('');
  const [groupBy, setGroupBy] = useState<GroupByMode>('category');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [difficultyFilter, setDifficultyFilter] =
    useState<DifficultyFilter>('all');

  const getStatus = (id: string): QuestionStatus =>
    progress[id]?.status ?? 'unsolved';

  const stats = useMemo(() => {
    const total = questions.length;
    let solved = 0;
    let inProgress = 0;

    const byDifficulty: Record<Difficulty, { solved: number; total: number }> = {
      Easy: { solved: 0, total: 0 },
      Medium: { solved: 0, total: 0 },
      Hard: { solved: 0, total: 0 },
      'Very Hard': { solved: 0, total: 0 },
    };

    for (const q of questions) {
      const st = progress[q.id]?.status ?? 'unsolved';
      byDifficulty[q.difficulty].total += 1;
      if (st === 'completed') {
        solved += 1;
        byDifficulty[q.difficulty].solved += 1;
      } else if (st === 'in_progress') {
        inProgress += 1;
      }
    }

    const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
    return { total, solved, inProgress, pct, byDifficulty };
  }, [questions, progress]);

  const filteredQuestions = useMemo(() => {
    const qLower = search.trim().toLowerCase();
    return questions.filter((q) => {
      const st = progress[q.id]?.status ?? 'unsolved';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) {
        return false;
      }
      if (qLower) {
        const matchTitle = q.title.toLowerCase().includes(qLower);
        const matchCat = q.category.toLowerCase().includes(qLower);
        const matchDiff = q.difficulty.toLowerCase().includes(qLower);
        if (!matchTitle && !matchCat && !matchDiff) return false;
      }
      return true;
    });
  }, [questions, progress, search, statusFilter, difficultyFilter]);

  const groupedQuestions = useMemo(() => {
    const groups = new Map<string, Question[]>();
    if (groupBy === 'difficulty') {
      for (const diff of DIFFICULTY_ORDER) {
        const items = filteredQuestions.filter((q) => q.difficulty === diff);
        if (items.length > 0) groups.set(diff, items);
      }
    } else {
      for (const q of filteredQuestions) {
        const existing = groups.get(q.category) ?? [];
        existing.push(q);
        groups.set(q.category, existing);
      }
    }
    return Array.from(groups.entries());
  }, [filteredQuestions, groupBy]);

  const hasActiveFilters =
    search.trim() !== '' ||
    statusFilter !== 'all' ||
    difficultyFilter !== 'all';

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setDifficultyFilter('all');
  };

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (stats.pct / 100) * circumference;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Editorial Hero Header */}
      <section className="relative overflow-hidden rounded-3xl af-card af-grid-bg p-6 sm:p-8">
        <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-indigo-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-sky-500/10 blur-3xl" />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/12 border border-indigo-400/25 text-indigo-300 text-xs font-semibold tracking-wide mb-3.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>15 Core Categories · Live JS, TS & Python Runner</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Master Technical{' '}
              <span className="bg-gradient-to-r from-indigo-300 via-sky-300 to-emerald-300 bg-clip-text text-transparent">
                Coding Interviews
              </span>
            </h1>
            <p className="text-sm sm:text-[15px] text-slate-300/90 mt-2 leading-relaxed">
              Practice curated algorithmic problems in a 4-pane IDE with progressive hints, Big-O analyses, and instant test verification — or author your own custom problems in Studio.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onPickRandom}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-b from-indigo-500 to-[#5661d6] hover:from-indigo-400 hover:to-[#626ee3] border border-indigo-300/25 shadow-[0_8px_22px_-6px_rgba(99,102,241,0.6),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all active:scale-[0.98] cursor-pointer"
            >
              <Shuffle className="w-4 h-4" />
              <span>Practice Random</span>
            </button>
            <button
              type="button"
              onClick={onOpenStudio}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-100 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.12] transition-all active:scale-[0.98] cursor-pointer"
            >
              <Plus className="w-4 h-4 text-indigo-300" />
              <span>New Question</span>
            </button>
          </div>
        </div>
      </section>

      {/* Bento Progress & Difficulty Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Mastery Ring Card */}
        <div className="lg:col-span-4 af-card rounded-2xl p-5 flex items-center gap-5">
          <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 92 92">
              <defs>
                <linearGradient id="masteryGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#34d399" />
                  <stop offset="55%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#38bdf8" />
                </linearGradient>
              </defs>
              <circle
                cx="46"
                cy="46"
                r={radius}
                fill="none"
                stroke="rgba(148,163,184,0.12)"
                strokeWidth="7.5"
              />
              <circle
                cx="46"
                cy="46"
                r={radius}
                fill="none"
                stroke="url(#masteryGrad)"
                strokeWidth="7.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
                className="transition-all duration-700 ease-out drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-extrabold text-white tabular-nums">
                {stats.pct}%
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                Mastery
              </span>
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Overall Progress
            </div>
            <p className="text-lg font-bold text-white mt-1 tabular-nums">
              {stats.solved}{' '}
              <span className="text-sm font-medium text-slate-400">
                / {stats.total} completed
              </span>
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-slate-400 tabular-nums">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-300">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                {stats.inProgress} In Progress
              </span>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-500/10 border border-slate-500/20 text-slate-300">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                {Math.max(0, stats.total - stats.solved - stats.inProgress)} Left
              </span>
            </div>
          </div>
        </div>

        {/* 4 Difficulty Cards */}
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {DIFFICULTY_ORDER.map((diff) => {
            const style = DIFFICULTY_STYLES[diff];
            const dStats = stats.byDifficulty[diff];
            const dPct =
              dStats.total > 0
                ? Math.round((dStats.solved / dStats.total) * 100)
                : 0;
            const isSelected = difficultyFilter === diff;

            return (
              <button
                key={diff}
                type="button"
                onClick={() =>
                  setDifficultyFilter((prev) => (prev === diff ? 'all' : diff))
                }
                className={`relative overflow-hidden text-left rounded-2xl p-4 af-card af-card-hover cursor-pointer ${
                  isSelected ? style.selectedRing : ''
                }`}
              >
                <div
                  className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${style.topGlow}`}
                />
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${style.text}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                    {diff}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                    {dPct}%
                  </span>
                </div>

                <div className="mt-3 flex items-baseline gap-1 tabular-nums">
                  <span className="text-2xl font-extrabold text-white">
                    {dStats.solved}
                  </span>
                  <span className="text-sm font-medium text-slate-500">
                    / {dStats.total}
                  </span>
                </div>

                <div className="mt-3 h-1.5 w-full rounded-full bg-[#030d18] overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${style.bar} transition-all duration-500`}
                    style={{ width: `${dPct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Command-style Filter Bar */}
      <section className="af-card rounded-2xl p-3.5 flex flex-col lg:flex-row lg:items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by problem title, category, or difficulty..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#04111f]/90 border border-white/[0.08] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/20 transition-all"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Status Pills */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#04111f]/80 border border-white/[0.06] overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'unsolved', label: 'Unsolved' },
              { id: 'in_progress', label: 'In Progress' },
              { id: 'completed', label: 'Solved' },
            ] as const
          ).map((st) => {
            const active = statusFilter === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/35'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {st.label}
              </button>
            );
          })}
        </div>

        {/* Group By Toggle */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#04111f]/80 border border-white/[0.06] shrink-0">
          <button
            type="button"
            onClick={() => setGroupBy('category')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              groupBy === 'category'
                ? 'bg-[#143252] text-white border border-white/15'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <FolderKanban className="w-3.5 h-3.5" />
            Category
          </button>
          <button
            type="button"
            onClick={() => setGroupBy('difficulty')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              groupBy === 'difficulty'
                ? 'bg-[#143252] text-white border border-white/15'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Difficulty
          </button>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Reset
          </button>
        )}
      </section>

      {/* Grouped Question Cards */}
      {groupedQuestions.length === 0 ? (
        <div className="af-card rounded-2xl p-12 text-center">
          <p className="text-base font-semibold text-white">
            No questions match your current filters
          </p>
          <p className="text-sm text-slate-400 mt-1">
            Try clearing your search query or switching difficulty/status filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-indigo-500 hover:bg-indigo-400 transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {groupedQuestions.map(([groupName, groupItems]) => {
            const solvedInGroup = groupItems.filter(
              (q) => getStatus(q.id) === 'completed',
            ).length;

            return (
              <section key={groupName} className="space-y-3.5">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <h2 className="text-base font-bold tracking-tight text-white">
                      {groupName}
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/[0.05] border border-white/[0.08] text-slate-300 tabular-nums">
                      {solvedInGroup} / {groupItems.length} solved
                    </span>
                  </div>
                  <div className="hidden sm:block flex-1 h-px bg-gradient-to-r from-white/[0.08] to-transparent max-w-md" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {groupItems.map((q) => {
                    const st = getStatus(q.id);
                    const diffStyle = DIFFICULTY_STYLES[q.difficulty];

                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => onSelectQuestion(q.id)}
                        className="group text-left af-card af-card-hover rounded-2xl p-4 flex flex-col justify-between gap-3.5 cursor-pointer"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <span className="mt-0.5 shrink-0">
                              {st === 'completed' ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.45)]" />
                              ) : st === 'in_progress' ? (
                                <Clock className="w-5 h-5 text-amber-400" />
                              ) : (
                                <Circle className="w-5 h-5 text-slate-600 group-hover:text-indigo-400/70 transition-colors" />
                              )}
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-[15px] font-semibold text-slate-100 group-hover:text-white transition-colors truncate">
                                {q.title}
                              </h3>
                              <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                                <span
                                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${diffStyle.bg} ${diffStyle.border} ${diffStyle.text}`}
                                >
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${diffStyle.dot}`}
                                  />
                                  {q.difficulty}
                                </span>
                                {groupBy === 'difficulty' && (
                                  <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-white/[0.04] border border-white/[0.08] text-slate-300">
                                    {q.category}
                                  </span>
                                )}
                                {q.isCustom && (
                                  <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-500/15 border border-indigo-400/30 text-indigo-300">
                                    Custom
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-300 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                        </div>

                        <div className="pt-2.5 border-t border-white/[0.06] flex items-center justify-between gap-2 text-[11px] text-slate-400">
                          <span className="inline-flex items-center gap-1.5 font-mono truncate">
                            <Cpu className="w-3.5 h-3.5 text-indigo-400/80 shrink-0" />
                            <span className="truncate">
                              {q.optimalComplexity.time}
                            </span>
                          </span>
                          <span className="font-mono text-slate-500 shrink-0">
                            {q.testCases.length} tests
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default QuestionsLibrary;
