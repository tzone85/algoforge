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
    badge: string;
    bar: string;
    label: string;
    activeCard: string;
  }
> = {
  Easy: {
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    bar: 'bg-emerald-600',
    label: 'text-emerald-700',
    activeCard: 'border-emerald-600 ring-1 ring-emerald-600/20 bg-emerald-50/40',
  },
  Medium: {
    badge: 'bg-blue-50 text-blue-800 border-blue-200',
    bar: 'bg-blue-600',
    label: 'text-blue-700',
    activeCard: 'border-blue-600 ring-1 ring-blue-600/20 bg-blue-50/40',
  },
  Hard: {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    bar: 'bg-amber-600',
    label: 'text-amber-700',
    activeCard: 'border-amber-600 ring-1 ring-amber-600/20 bg-amber-50/40',
  },
  'Very Hard': {
    badge: 'bg-rose-50 text-rose-800 border-rose-200',
    bar: 'bg-rose-600',
    label: 'text-rose-700',
    activeCard: 'border-rose-600 ring-1 ring-rose-600/20 bg-rose-50/40',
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Question Library
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Structured algorithm and data structure practice across 15 core categories with live JavaScript, TypeScript, and Python execution.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onPickRandom}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 transition-colors cursor-pointer"
          >
            <Shuffle className="w-4 h-4 text-slate-500" />
            <span>Pick Random</span>
          </button>
          <button
            type="button"
            onClick={onOpenStudio}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Question</span>
          </button>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Overall Completion Card */}
        <div className="lg:col-span-4 af-card rounded-lg p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Overall Completion
            </span>
            <span className="text-sm font-bold text-blue-700 tabular-nums">
              {stats.pct}%
            </span>
          </div>

          <div className="mt-2 flex items-baseline gap-2 tabular-nums">
            <span className="text-3xl font-bold text-slate-900">
              {stats.solved}
            </span>
            <span className="text-sm text-slate-500">
              of {stats.total} completed
            </span>
          </div>

          <div className="mt-3 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-blue-700 rounded-full transition-all duration-300"
              style={{ width: `${stats.pct}%` }}
            />
          </div>

          <div className="mt-3 flex items-center gap-4 text-xs text-slate-600 tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              {stats.inProgress} in progress
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-slate-300" />
              {Math.max(0, stats.total - stats.solved - stats.inProgress)} remaining
            </span>
          </div>
        </div>

        {/* 4 Difficulty Filter Cards */}
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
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
                className={`text-left rounded-lg p-4 af-card af-card-hover cursor-pointer ${
                  isSelected ? style.activeCard : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-semibold uppercase tracking-wider ${style.label}`}
                  >
                    {diff}
                  </span>
                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    {dPct}%
                  </span>
                </div>

                <div className="mt-2.5 flex items-baseline gap-1 tabular-nums">
                  <span className="text-2xl font-bold text-slate-900">
                    {dStats.solved}
                  </span>
                  <span className="text-sm text-slate-500">
                    / {dStats.total}
                  </span>
                </div>

                <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${style.bar} transition-all duration-300`}
                    style={{ width: `${dPct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Filter Toolbar */}
      <section className="af-card rounded-lg p-3 flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by title, category, or difficulty..."
            className="w-full pl-9 pr-8 py-2 rounded-md bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1 p-0.5 rounded-md bg-slate-100 border border-slate-200 overflow-x-auto no-scrollbar">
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
                className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st.label}
              </button>
            );
          })}
        </div>

        {/* Group By Toggle */}
        <div className="flex items-center gap-1 p-0.5 rounded-md bg-slate-100 border border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => setGroupBy('category')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer ${
              groupBy === 'category'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FolderKanban className="w-3.5 h-3.5" />
            Category
          </button>
          <button
            type="button"
            onClick={() => setGroupBy('difficulty')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer ${
              groupBy === 'difficulty'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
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
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Reset
          </button>
        )}
      </section>

      {/* Grouped Question Lists */}
      {groupedQuestions.length === 0 ? (
        <div className="af-card rounded-lg p-12 text-center">
          <p className="text-base font-semibold text-slate-900">
            No questions match your current filters
          </p>
          <p className="text-sm text-slate-600 mt-1">
            Clear your search query or adjust the difficulty and status filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedQuestions.map(([groupName, groupItems]) => {
            const solvedInGroup = groupItems.filter(
              (q) => getStatus(q.id) === 'completed',
            ).length;

            return (
              <section key={groupName} className="af-card rounded-lg overflow-hidden">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4">
                  <h2 className="text-sm font-semibold text-slate-900">
                    {groupName}
                  </h2>
                  <span className="text-xs font-medium text-slate-600 tabular-nums">
                    {solvedInGroup} of {groupItems.length} solved
                  </span>
                </div>

                <div className="divide-y divide-slate-200">
                  {groupItems.map((q) => {
                    const st = getStatus(q.id);
                    const diffStyle = DIFFICULTY_STYLES[q.difficulty];

                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => onSelectQuestion(q.id)}
                        className="group w-full text-left px-4 py-3.5 hover:bg-slate-50 transition-colors flex items-center justify-between gap-4 cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="shrink-0">
                            {st === 'completed' ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            ) : st === 'in_progress' ? (
                              <Clock className="w-4 h-4 text-amber-600" />
                            ) : (
                              <Circle className="w-4 h-4 text-slate-300 group-hover:text-slate-400" />
                            )}
                          </span>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-slate-900 group-hover:text-blue-700 transition-colors truncate">
                                {q.title}
                              </span>
                              {q.isCustom && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 border border-slate-200 text-slate-700">
                                  Custom
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span className="hidden md:inline-block font-mono text-xs text-slate-500">
                            {q.optimalComplexity.time}
                          </span>
                          {groupBy === 'difficulty' && (
                            <span className="hidden sm:inline-block px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                              {q.category}
                            </span>
                          )}
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-medium border ${diffStyle.badge}`}
                          >
                            {q.difficulty}
                          </span>
                          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-700 transition-colors" />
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
