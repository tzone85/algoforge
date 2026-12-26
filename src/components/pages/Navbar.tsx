import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Blocks,
  BookOpen,
  Brain,
  Check,
  ChevronDown,
  Code2,
  Cpu,
  Layout,
  Network,
  Server,
  Shuffle,
  Smartphone,
  Timer,
  Wrench,
} from 'lucide-react';
import type { ProductTrackId } from '../../shared/suiteTypes';

export type NavTab =
  | 'questions'
  | 'crash-course'
  | 'assessments'
  | 'studio'
  | 'certificates';

export interface NavbarProps {
  activeTab: NavTab;
  onNavigate: (tab: NavTab) => void;
  solvedCount: number;
  totalCount: number;
  onPickRandom: () => void;
  activeTrack?: ProductTrackId;
  onSelectTrack?: (trackId: ProductTrackId) => void;
}

interface ProductTrackMeta {
  id: ProductTrackId;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PRODUCT_TRACKS: ProductTrackMeta[] = [
  {
    id: 'algorithms',
    label: 'Algorithms',
    subtitle: 'Data structures & coding interviews',
    icon: Code2,
  },
  {
    id: 'systems',
    label: 'Systems Design',
    subtitle: 'Distributed architecture & scaling',
    icon: Network,
  },
  {
    id: 'frontend',
    label: 'Frontend',
    subtitle: 'HTML, CSS, JS, DOM & React patterns',
    icon: Layout,
  },
  {
    id: 'ml',
    label: 'Machine Learning',
    subtitle: 'ML systems, models & math fundamentals',
    icon: Brain,
  },
  {
    id: 'infra',
    label: 'Infrastructure',
    subtitle: 'Cloud, containers, networking & SRE',
    icon: Server,
  },
  {
    id: 'blockchain',
    label: 'Blockchain',
    subtitle: 'Consensus, smart contracts & protocols',
    icon: Blocks,
  },
  {
    id: 'ios',
    label: 'iOS & Swift',
    subtitle: 'SwiftUI, concurrency & mobile architecture',
    icon: Smartphone,
  },
];

const ALGO_NAV_ITEMS: {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'questions', label: 'Questions', icon: Code2 },
  { id: 'crash-course', label: 'Crash Course', icon: BookOpen },
  { id: 'assessments', label: 'Assessments', icon: Timer },
  { id: 'studio', label: 'Studio', icon: Wrench },
  { id: 'certificates', label: 'Certificates', icon: Award },
];

const SUITE_QUICK_ITEMS: {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'studio', label: 'Studio', icon: Wrench },
  { id: 'certificates', label: 'Certificates', icon: Award },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onNavigate,
  solvedCount,
  totalCount,
  onPickRandom,
  activeTrack = 'algorithms',
  onSelectTrack,
}) => {
  const [productsOpen, setProductsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const pct = totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0;
  const currentTrackMeta =
    PRODUCT_TRACKS.find((t) => t.id === activeTrack) ?? PRODUCT_TRACKS[0];
  const CurrentTrackIcon = currentTrackMeta.icon;

  useEffect(() => {
    if (!productsOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setProductsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setProductsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [productsOpen]);

  const handleSelectTrack = (trackId: ProductTrackId) => {
    setProductsOpen(false);
    onSelectTrack?.(trackId);
  };

  const handleBrandClick = () => {
    if (activeTrack !== 'algorithms') {
      onSelectTrack?.('algorithms');
    }
    onNavigate('questions');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200 print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
        {/* Brand + Products Dropdown */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleBrandClick}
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

          {/* Products Selector */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={productsOpen}
              onClick={() => setProductsOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 h-8 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                productsOpen
                  ? 'bg-slate-100 text-slate-900 border-slate-300'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Cpu className="w-3.5 h-3.5 text-blue-700" />
              <span>Products</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-500 transition-transform ${
                  productsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {productsOpen && (
              <div
                role="menu"
                aria-label="AlgoForge product tracks"
                className="absolute left-0 mt-2 w-72 rounded-lg bg-white border border-slate-200 shadow-lg py-1.5 z-50"
              >
                <div className="px-3 py-1.5 border-b border-slate-100">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Preparation Tracks
                  </p>
                </div>
                <div className="py-1">
                  {PRODUCT_TRACKS.map((track) => {
                    const TrackIcon = track.icon;
                    const isSelected = activeTrack === track.id;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        role="menuitem"
                        onClick={() => handleSelectTrack(track.id)}
                        className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50 text-blue-700'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`flex items-center justify-center w-7 h-7 rounded-md border shrink-0 ${
                              isSelected
                                ? 'bg-white border-blue-200 text-blue-700'
                                : 'bg-slate-50 border-slate-200 text-slate-500'
                            }`}
                          >
                            <TrackIcon className="w-3.5 h-3.5" />
                          </span>
                          <div className="min-w-0">
                            <div
                              className={`text-sm font-semibold truncate ${
                                isSelected ? 'text-blue-700' : 'text-slate-900'
                              }`}
                            >
                              {track.label}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {track.subtitle}
                            </div>
                          </div>
                        </div>
                        {isSelected && (
                          <Check className="w-4 h-4 text-blue-700 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Primary Navigation */}
        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-1 overflow-x-auto no-scrollbar h-full"
        >
          {activeTrack === 'algorithms' ? (
            ALGO_NAV_ITEMS.map((item) => {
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
            })
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5 px-3 h-8 rounded-md bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-700 whitespace-nowrap">
                <CurrentTrackIcon className="w-3.5 h-3.5" />
                <span>{currentTrackMeta.label}</span>
              </span>

              <span
                aria-hidden="true"
                className="mx-1 h-4 w-px bg-slate-200 shrink-0"
              />

              {SUITE_QUICK_ITEMS.map((item) => {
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

              <button
                type="button"
                onClick={() => {
                  onSelectTrack?.('algorithms');
                  onNavigate('questions');
                }}
                className="flex items-center gap-1.5 px-3 h-9 rounded-md text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Code2 className="w-4 h-4 text-slate-400" />
                <span>Algorithms</span>
              </button>
            </>
          )}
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

