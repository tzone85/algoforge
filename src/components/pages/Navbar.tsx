import React from 'react';
import {
  BookOpen,
  CheckCircle2,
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

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'questions', label: 'Questions', icon: Code2 },
  { id: 'crash-course', label: 'Crash Course', icon: BookOpen },
  { id: 'assessments', label: 'Assessments', icon: Timer },
  { id: 'studio', label: 'Question Studio', icon: Wrench },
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
    <header className="sticky top-0 z-40 w-full bg-[#001528]/95 border-b border-slate-700/40 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => onNavigate('questions')}
          className="flex items-center gap-2.5 group focus:outline-none shrink-0 cursor-pointer"
        >
          <span className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br from-[#626ee3] to-[#434db8] shadow-lg shadow-[#626ee3]/25 group-hover:shadow-[#626ee3]/40 transition-shadow">
            <svg
              viewBox="0 0 28 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5"
              aria-hidden="true"
            >
              <path
                d="M14 3L24 8.75V19.25L14 25L4 19.25V8.75L14 3Z"
                stroke="white"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              <path
                d="M10.5 11.5L7.75 14L10.5 16.5"
                stroke="#C7D2FE"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M17.5 11.5L20.25 14L17.5 16.5"
                stroke="#C7D2FE"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M15.2 10.2L12.8 17.8"
                stroke="white"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <div className="flex flex-col text-left leading-none">
            <span className="text-lg font-bold tracking-tight text-white">
              Algo<span className="text-[#818cf8]">Forge</span>
            </span>
            <span className="text-[10px] font-medium uppercase tracking-widest text-slate-400">
              Interview Prep
            </span>
          </div>
        </button>

        {/* Navigation Tabs */}
        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-1 overflow-x-auto no-scrollbar py-1"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#15314b] text-white border border-[#626ee3]/50 shadow-sm shadow-[#626ee3]/15'
                    : 'text-slate-300 hover:text-white hover:bg-[#15314b]/60 border border-transparent'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? 'text-[#818cf8]' : 'text-slate-400'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Solved Counter Pill + Pick Random */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-[#15314b]/90 border border-slate-700/50"
            title={`${pct}% of all questions solved`}
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <span className="text-white">{solvedCount}</span>
              <span className="text-slate-400">/</span>
              <span className="text-slate-300">{totalCount}</span>
              <span className="text-slate-400 font-normal">Solved</span>
            </div>
            <div className="w-12 h-1.5 bg-[#001528] rounded-full overflow-hidden hidden md:block">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-[#626ee3] rounded-full transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onPickRandom}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold text-white bg-[#626ee3] hover:bg-[#7480f0] active:scale-[0.98] transition-all shadow-md shadow-[#626ee3]/25 cursor-pointer"
          >
            <Shuffle className="w-4 h-4" />
            <span className="hidden md:inline">Pick Random</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
