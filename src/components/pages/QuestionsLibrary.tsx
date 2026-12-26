import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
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
    ringBorder: string;
  }
> = {
  Easy: {
    text: 'text-emerald-400',
    bg: 'bg-emerald-500/15',
    border: 'border-emerald-500/30',
    bar: 'bg-emerald-400',
    dot: 'bg-emerald-400',
    ringBorder: 'border-emerald-500/40',
  },
  Medium: {
    text: 'text-sky-400',
    bg: 'bg-sky-500/15',
    border: 'border-sky-500/30',
    bar: 'bg-sky-400',
    dot: 'bg-sky-400',
    ringBorder: 'border-sky-500/40',
  },
  Hard: {
    text: 'text-rose-400',
    bg: 'bg-rose-500/15',
    border: 'border-rose-500/30',
    bar: 'bg-rose-400',
    dot: 'bg-rose-400',
    ringBorder: 'border-rose-500/40',
  },
  'Very Hard': {
    text: 'text-violet-400',
    bg: 'bg-violet-500/15',
    border: 'border-violet-500/30',
    bar: 'bg-violet-400',
    dot: 'bg-violet-400',
    ringBorder: 'border-violet-500/40',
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

  // SVG Ring math
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (stats.pct / 100) * circumference;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Hero & Stats Strip */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Overall Progress Ring Card */}
        <div className="lg:col-span-4 bg-gradient-to-br from-[#15314b] to-[#0c233a] border border-slate-700/50 rounded-2xl p-5 flex items-center gap-5 shadow-lg shadow-black/20">
          <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 84 84">
              <circle
                cx="42"
                cy="42"
                r={radius}
                fill="none"
                stroke="#001528"
                strokeWidth="7"
              />
              <circle
                cx="42"
                cy="42"
                r={radius}
                fill="none"
                stroke="#626ee3"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold text-white">{stats.pct}%</span>
              <span className="text-[10px] uppercase tracking-wider text-slate-400">
                Done
              </span>
            </div>
          </div>

          <div className="min-w-0">
            <h1 className="text-lg font-bold text-white tracking-tight">
              Coding Interview Library
            </h1>
            <p className="text-sm text-slate-300 mt-1">
              <span className="font-semibold text-white">{stats.solved}</span>{' '}
              of <span className="font-semibold text-white">{stats.total}</span>{' '}
              questions completed
            </p>
            <div className="flex items-center gap-3 mt-2.5 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                {stats.inProgress} In Progress
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-slate-500" />
                {Math.max(0, stats.total - stats.solved - stats.inProgress)}{' '}
                Remaining
              </span>
            </div>
          </div>
        </div>

        {/* 4 Difficulty Progress Cards */}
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
                className={`text-left rounded-2xl p-4 border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? `bg-[#1c3d5c] ${style.ringBorder} ring-1 ring-[#626ee3]/50 shadow-lg`
                    : 'bg-[#15314b]/80 border-slate-700/50 hover:bg-[#1c3d5c]/70 hover:border-slate-600/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-sm font-semibold ${style.text}`}>
                    {diff}
                  </span>
                  <span
                    className={`text-xs font-mono px-2 py-0.5 rounded-full ${style.bg} ${style.text}`}
                  >
                    {dPct}%
                  </span>
                </div>

                <div className="mt-4">
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold text-white">
                      {dStats.solved}
                    </span>
                    <span className="text-sm text-slate-400">
                      / {dStats.total}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-[#001528] rounded-full overflow-hidden mt-2.5">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${style.bar}`}
                      style={{ width: `${dPct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Filter Bar */}
      <section className="bg-[#15314b]/75 border border-slate-700/50 rounded-2xl p-4 flex flex-col xl:flex-row xl:items-center gap-3.5 justify-between">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions or categories..."
              className="w-full pl-10 pr-9 py-2 rounded-lg bg-[#001528] border border-slate-700/60 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:border-[#626ee3] focus:ring-1 focus:ring-[#626ee3]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Group By Toggle */}
          <div className="inline-flex items-center p-1 rounded-lg bg-[#001528] border border-slate-700/60">
            <button
              type="button"
              onClick={() => setGroupBy('category')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                groupBy === 'category'
                  ? 'bg-[#626ee3] text-white shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <FolderKanban className="w-3.5 h-3.5" />
              Category
            </button>
            <button
              type="button"
              onClick={() => setGroupBy('difficulty')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                groupBy === 'difficulty'
                  ? 'bg-[#626ee3] text-white shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Difficulty
            </button>
          </div>

          {/* Status Filter */}
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="px-3 py-2 rounded-lg bg-[#001528] border border-slate-700/60 text-xs font-medium text-slate-200 focus:outline-none focus:border-[#626ee3] cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="unsolved">Unsolved</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          {/* Difficulty Filter */}
          <select
            aria-label="Filter by difficulty"
            value={difficultyFilter}
            onChange={(e) =>
              setDifficultyFilter(e.target.value as DifficultyFilter)
            }
            className="px-3 py-2 rounded-lg bg-[#001528] border border-slate-700/60 text-xs font-medium text-slate-200 focus:outline-none focus:border-[#626ee3] cursor-pointer"
          >
            <option value="all">All Difficulties</option>
            {DIFFICULTY_ORDER.map((diff) => (
              <option key={diff} value={diff}>
                {diff}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-slate-400 hover:text-white underline underline-offset-2 cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onPickRandom}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-200 bg-[#001528] hover:bg-[#1c3d5c] border border-slate-700/60 hover:border-[#626ee3]/60 transition-all cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5 text-[#818cf8]" />
            Pick Random
          </button>
          <button
            type="button"
            onClick={onOpenStudio}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-[#626ee3] hover:bg-[#7480f0] transition-all shadow-sm shadow-[#626ee3]/30 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Question
          </button>
        </div>
      </section>

      {/* Grouped Question Cards */}
      {groupedQuestions.length === 0 ? (
        <div className="bg-[#15314b]/50 border border-slate-700/40 rounded-2xl p-12 text-center">
          <p className="text-slate-300 font-medium">
            No questions match your current filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#626ee3] hover:bg-[#7480f0] transition-colors cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {groupedQuestions.map(([groupName, groupItems]) => {
            const groupSolved = groupItems.filter(
              (q) => getStatus(q.id) === 'completed',
            ).length;
            const isDifficultyGroup = groupBy === 'difficulty';
            const diffStyle = isDifficultyGroup
              ? DIFFICULTY_STYLES[groupName as Difficulty]
              : null;

            return (
              <section key={groupName} className="space-y-3.5">
                <div className="flex items-center justify-between border-b border-slate-700/40 pb-2.5">
                  <div className="flex items-center gap-2.5">
                    {diffStyle ? (
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${diffStyle.dot}`}
                      />
                    ) : (
                      <span className="w-2.5 h-2.5 rounded-sm bg-[#626ee3]" />
                    )}
                    <h2
                      className={`text-base font-bold tracking-tight ${
                        diffStyle ? diffStyle.text : 'text-white'
                      }`}
                    >
                      {groupName}
                    </h2>
                  </div>
                  <span className="text-xs font-mono text-slate-400 bg-[#001528] px-2.5 py-1 rounded-full border border-slate-700/50">
                    {groupSolved} / {groupItems.length} solved
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                  {groupItems.map((q) => {
                    const status = getStatus(q.id);
                    const style = DIFFICULTY_STYLES[q.difficulty];

                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => onSelectQuestion(q.id)}
                        className="group text-left bg-[#15314b]/75 hover:bg-[#1c3d5c]/95 border border-slate-700/45 hover:border-[#626ee3]/75 rounded-xl p-4 transition-all duration-150 shadow-sm hover:shadow-md hover:shadow-[#626ee3]/10 flex flex-col justify-between gap-3 cursor-pointer"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <span className="mt-0.5 shrink-0">
                              {status === 'completed' ? (
                                <CheckCircle2
                                  className="w-5 h-5 text-emerald-400"
                                  aria-label="Completed"
                                />
                              ) : status === 'in_progress' ? (
                                <Clock
                                  className="w-5 h-5 text-amber-400"
                                  aria-label="In Progress"
                                />
                              ) : (
                                <Circle
                                  className="w-5 h-5 text-slate-500 group-hover:text-slate-400"
                                  aria-label="Unsolved"
                                />
                              )}
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-sm font-semibold text-slate-100 group-hover:text-white leading-snug truncate">
                                {q.title}
                              </h3>
                              <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                                {q.optimalComplexity.time} time ·{' '}
                                {q.optimalComplexity.space} space
                              </p>
                            </div>
                          </div>

                          <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-[#818cf8] group-hover:translate-x-0.5 transition-all shrink-0 mt-0.5" />
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${style.bg} ${style.text} ${style.border}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${style.dot}`}
                            />
                            {q.difficulty}
                          </span>

                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#001528]/80 text-slate-300 border border-slate-700/50">
                            {q.category}
                          </span>

                          {q.isCustom && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#626ee3]/20 text-[#a5b4fc] border border-[#626ee3]/40">
                              <Sparkles className="w-3 h-3" />
                              Custom
                            </span>
                          )}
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
