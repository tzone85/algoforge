import React from 'react';
import {
  BookOpen,
  Code2,
  Shuffle,
  Sparkles,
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
  const miniR = 8;
  const miniCirc = 2 * Math.PI * miniR;
  const miniOffset = miniCirc - (pct / 100) * miniCirc;

  return (
    <header className="sticky top-0 z-40 w-full bg-[#04111f]/80 border-b border-white/[0.07] backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => onNavigate('questions')}
          className="flex items-center gap-3 group focus:outline-none shrink-0 cursor-pointer"
        >
          <span className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-[#626ee3] to-sky-500 shadow-[0_0_20px_rgba(99,102,241,0.38),inset_0_1px_0_rgba(255,255,255,0.3)] group-hover:shadow-[0_0_26px_rgba(99,102,241,0.58)] group-hover:scale-[1.03] transition-all">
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
                stroke="#E0E7FF"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M17.5 11.5L20.25 14L17.5 16.5"
                stroke="#E0E7FF"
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
            <span className="text-[17px] font-extrabold tracking-tight text-white">
              Algo<span className="bg-gradient-to-r from-indigo-400 to-sky-400 bg-clip-text text-transparent">Forge</span>
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400 mt-0.5">
              Interview OS
            </span>
          </div>
        </button>

        {/* Segmented Pill Navigation */}
        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.03] border border-white/[0.07] overflow-x-auto no-scrollbar"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-b from-[#173657] to-[#102842] text-white border border-indigo-400/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_4px_12px_rgba(0,0,0,0.28)]'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-indigo-400' : 'text-slate-500'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Progress Pill + Pick Random CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white/[0.035] border border-white/[0.08]"
            title={`${pct}% of all questions solved`}
          >
            <svg className="w-5 h-5 -rotate-90 shrink-0" viewBox="0 0 22 22">
              <circle
                cx="11"
                cy="11"
                r={miniR}
                fill="none"
                stroke="rgba(148,163,184,0.18)"
                strokeWidth="2.5"
              />
              <circle
                cx="11"
                cy="11"
                r={miniR}
                fill="none"
                stroke="#34d399"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={miniCirc}
                strokeDashoffset={miniOffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="flex items-baseline gap-1 text-xs font-semibold tabular-nums">
              <span className="text-white">{solvedCount}</span>
              <span className="text-slate-500">/</span>
              <span className="text-slate-400">{totalCount}</span>
              <span className="text-slate-500 font-medium ml-0.5 hidden md:inline">
                solved
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onPickRandom}
            className="group relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-b from-indigo-500 to-[#5661d6] hover:from-indigo-400 hover:to-[#626ee3] active:scale-[0.98] transition-all border border-indigo-300/25 shadow-[0_6px_18px_-4px_rgba(99,102,241,0.55),inset_0_1px_0_rgba(255,255,255,0.22)] cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5 transition-transform group-hover:rotate-12" />
            <span className="hidden md:inline">Pick Random</span>
            <Sparkles className="w-3 h-3 text-indigo-200 hidden lg:inline opacity-80" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
