import React from 'react';
import {
  BookOpen,
  Code2,
  Shuffle,
  Timer,
  Wrench,
} from 'lucide-react';

export type NavTab = 'questions' | 'crash-course' | 'assessments' | 'studio';

export interface NavbarProps {
  activeTab: NavTab;
  onNavigate: (tab: NavTab) => void;
  solvedCount: number;
  totalCount: number;
  onPickRandom: () => void;
}

const NAV_ITEMS: {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'questions', label: 'Questions', icon: Code2 },
  { id: 'crash-course', label: 'Crash Course', icon: BookOpen },
  { id: 'assessments', label: 'Assessments', icon: Timer },
  { id: 'studio', label: 'Studio', icon: Wrench },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onNavigate,
  solvedCount,
  totalCount,
  onPickRandom,
}) => {
  const pct = totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0;

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('questions')}
          className="flex items-center gap-2.5 focus:outline-none shrink-0 cursor-pointer"
        >
          <span className="flex items-center justify-center w-8 h-8 rounded-md bg-slate-900 text-white">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-4 h-4"
              aria-hidden="true"
            >
              <path
                d="M8 7L3.5 12L8 17"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M16 7L20.5 12L16 17"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M13.5 5.5L10.5 18.5"
                stroke="#60a5fa"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <div className="flex flex-col text-left leading-none">
            <span className="text-[15px] font-bold tracking-tight text-slate-900">
              AlgoForge
            </span>
            <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500 mt-0.5">
              Technical Prep
            </span>
          </div>
        </button>

        {/* Primary Navigation */}
        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-1 overflow-x-auto no-scrollbar h-full"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative flex items-center gap-2 px-3 h-9 rounded-md text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-slate-100 text-slate-900 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? 'text-blue-700' : 'text-slate-400'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-md bg-slate-50 border border-slate-200"
            title={`${pct}% of all questions solved`}
          >
            <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-700 rounded-full transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="flex items-baseline gap-1 text-xs font-medium tabular-nums text-slate-600">
              <span className="font-semibold text-slate-900">{solvedCount}</span>
              <span>/</span>
              <span>{totalCount}</span>
              <span className="hidden md:inline text-slate-500">solved</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onPickRandom}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 active:bg-blue-900 transition-colors cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Random</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
