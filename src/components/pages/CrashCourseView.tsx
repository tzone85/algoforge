import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Code2,
  Copy,
  Lightbulb,
  Table2,
} from 'lucide-react';
import type { CrashCourseLesson } from '../../shared/types';

export interface CrashCourseViewProps {
  lessons: CrashCourseLesson[];
}

function getComplexityBadgeClass(value: string): string {
  const lower = value.toLowerCase();
  if (lower.includes('o(1)')) {
    return 'bg-emerald-500/12 text-emerald-300 border-emerald-500/30';
  }
  if (lower.includes('log')) {
    return 'bg-sky-500/12 text-sky-300 border-sky-500/30';
  }
  if (lower.includes('n²') || lower.includes('n^2') || lower.includes('2^n')) {
    return 'bg-rose-500/12 text-rose-300 border-rose-500/30';
  }
  return 'bg-amber-500/12 text-amber-300 border-amber-500/30';
}

export const CrashCourseView: React.FC<CrashCourseViewProps> = ({
  lessons,
}) => {
  const sortedLessons = useMemo(
    () => [...lessons].sort((a, b) => a.order - b.order),
    [lessons],
  );

  const [selectedId, setSelectedId] = useState<string>(
    sortedLessons[0]?.id ?? '',
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeIndex = useMemo(() => {
    const idx = sortedLessons.findIndex((l) => l.id === selectedId);
    return idx >= 0 ? idx : 0;
  }, [sortedLessons, selectedId]);

  const activeLesson = sortedLessons[activeIndex];
  const prevLesson = activeIndex > 0 ? sortedLessons[activeIndex - 1] : null;
  const nextLesson =
    activeIndex < sortedLessons.length - 1
      ? sortedLessons[activeIndex + 1]
      : null;

  const handleSelectLesson = (id: string) => {
    setSelectedId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyCode = async (key: string, snippet: string) => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  if (!activeLesson) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="af-card rounded-2xl p-12 text-center text-slate-400">
          No crash course lessons available yet.
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-[316px_1fr] gap-6 items-start">
        {/* Left Sticky Frosted Sidebar */}
        <aside className="lg:sticky lg:top-20 lg:max-h-[calc(100vh-6.5rem)] overflow-y-auto af-card backdrop-blur-xl rounded-2xl p-3.5">
          <div className="flex items-center justify-between gap-2 px-2 pb-3.5 mb-2.5 border-b border-white/[0.08]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center shrink-0">
                <BookOpen className="w-3.5 h-3.5 text-indigo-300" />
              </div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-100 truncate">
                DS Crash Course
              </h2>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[#04111f]/90 border border-white/[0.08] text-slate-300 tabular-nums shrink-0">
              {sortedLessons.length}
            </span>
          </div>

          <nav aria-label="Crash course lessons" className="space-y-1">
            {sortedLessons.map((lesson) => {
              const isActive = lesson.id === activeLesson.id;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => handleSelectLesson(lesson.id)}
                  className={`relative w-full text-left pl-3.5 pr-3 py-2.5 rounded-xl transition-all flex items-start gap-3 cursor-pointer border ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-500/[0.18] via-indigo-500/[0.08] to-sky-500/[0.03] border-indigo-400/35 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                      : 'bg-transparent border-transparent text-slate-300 hover:bg-white/[0.04] hover:border-white/[0.06] hover:text-white'
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-gradient-to-b from-indigo-400 via-indigo-300 to-sky-400 shadow-[0_0_10px_rgba(99,102,241,0.85)]"
                    />
                  )}

                  <span
                    className={`w-6 h-6 rounded-lg text-[11px] font-mono font-bold tabular-nums flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                      isActive
                        ? 'bg-gradient-to-b from-indigo-500 to-[#5661d6] text-white shadow-[0_4px_12px_-2px_rgba(99,102,241,0.65)]'
                        : 'bg-[#04111f]/90 text-slate-400 border border-white/[0.08]'
                    }`}
                  >
                    {String(lesson.order).padStart(2, '0')}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-[13px] font-semibold leading-snug line-clamp-2 ${
                        isActive ? 'text-white' : 'text-slate-200'
                      }`}
                    >
                      {lesson.title}
                    </div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-[11px] text-slate-400 truncate">
                        {lesson.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded-md bg-[#04111f]/80 text-slate-300 border border-white/[0.07] shrink-0">
                        <Clock className="w-2.5 h-2.5 text-indigo-300" />
                        {lesson.durationLabel}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Lesson Reader */}
        <article className="space-y-6 min-w-0">
          {/* Editorial Lesson Header */}
          <header className="relative overflow-hidden rounded-3xl af-card af-grid-bg p-6 sm:p-8">
            <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-500/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-sky-500/10 blur-3xl" />

            <div className="relative">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono font-bold tabular-nums bg-indigo-500/15 text-indigo-200 border border-indigo-400/30">
                  Lesson {String(activeLesson.order).padStart(2, '0')} /{' '}
                  {String(sortedLessons.length).padStart(2, '0')}
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/12 text-sky-300 border border-sky-400/25">
                  {activeLesson.category}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono tabular-nums bg-[#04111f]/85 text-slate-300 border border-white/[0.08]">
                  <Clock className="w-3.5 h-3.5 text-indigo-300" />
                  {activeLesson.durationLabel}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {activeLesson.title}
              </h1>
              <p className="text-base font-semibold bg-gradient-to-r from-indigo-300 via-sky-300 to-indigo-200 bg-clip-text text-transparent mt-1.5">
                {activeLesson.subtitle}
              </p>
              <p className="text-sm sm:text-[15px] text-slate-300/95 leading-relaxed mt-5 pt-5 border-t border-white/[0.08]">
                {activeLesson.summary}
              </p>
            </div>
          </header>

          {/* Lesson Sections */}
          <div className="space-y-5">
            {activeLesson.sections.map((section, idx) => {
              const codeKey = `${activeLesson.id}-sec-${idx}`;
              const isCopied = copiedKey === codeKey;
              return (
                <section
                  key={codeKey}
                  className="af-card rounded-2xl p-6 sm:p-7 space-y-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-md bg-indigo-500/12 border border-indigo-400/25 text-[11px] font-mono font-bold text-indigo-300 tabular-nums flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <h2 className="text-lg font-bold text-white tracking-tight">
                      {section.heading}
                    </h2>
                  </div>

                  <div className="space-y-3 text-sm sm:text-[15px] text-slate-200/95 leading-relaxed">
                    {section.body.split('\n\n').map((paragraph, pIdx) => (
                      <p key={pIdx} className="whitespace-pre-line">
                        {paragraph}
                      </p>
                    ))}
                  </div>

                  {section.code && (
                    <div className="rounded-xl overflow-hidden bg-[#030e1a] border border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_12px_28px_-12px_rgba(0,0,0,0.6)] mt-4">
                      <div className="flex items-center justify-between px-4 py-2.5 bg-[#04111f] border-b border-white/[0.08]">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1.5" aria-hidden="true">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-400/75" />
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-400/75" />
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/75" />
                          </div>
                          <span className="h-3.5 w-px bg-white/[0.08]" aria-hidden="true" />
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-300">
                            <Code2 className="w-3.5 h-3.5 text-indigo-300" />
                            {section.code.language}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyCode(codeKey, section.code!.snippet)
                          }
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                            isCopied
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                              : 'text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.09] border-white/[0.08]'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="p-4 sm:p-5 overflow-x-auto text-xs sm:text-[13px] font-mono text-slate-100 leading-relaxed">
                        <code>{section.code.snippet}</code>
                      </pre>
                    </div>
                  )}
                </section>
              );
            })}
          </div>

          {/* Crisp Big-O Complexity Table */}
          {activeLesson.complexityTable &&
            activeLesson.complexityTable.length > 0 && (
              <section className="af-card rounded-2xl p-6 sm:p-7 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center shrink-0">
                      <Table2 className="w-4 h-4 text-indigo-300" />
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                        Big-O Time Complexity Cheat Sheet
                      </h2>
                    </div>
                  </div>
                  <span className="hidden sm:inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-mono text-slate-400 bg-[#04111f]/85 border border-white/[0.08] tabular-nums">
                    {activeLesson.complexityTable.length} operations
                  </span>
                </div>

                <div className="overflow-x-auto rounded-xl bg-[#04111f]/85 border border-white/[0.08]">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#030e1a] text-[11px] uppercase tracking-wider text-slate-400 border-b border-white/[0.08]">
                        <th className="py-3 px-4 font-semibold">Operation</th>
                        <th className="py-3 px-4 font-semibold">Average Case</th>
                        <th className="py-3 px-4 font-semibold">Worst Case</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] text-sm">
                      {activeLesson.complexityTable.map((row, idx) => (
                        <tr
                          key={idx}
                          className="hover:bg-white/[0.03] transition-colors"
                        >
                          <td className="py-3.5 px-4 font-medium text-slate-100">
                            {row.operation}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-block font-mono text-xs font-semibold tabular-nums px-2.5 py-0.5 rounded-md border ${getComplexityBadgeClass(
                                row.average,
                              )}`}
                            >
                              {row.average}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-block font-mono text-xs font-semibold tabular-nums px-2.5 py-0.5 rounded-md border ${getComplexityBadgeClass(
                                row.worst,
                              )}`}
                            >
                              {row.worst}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

          {/* Elevated Key Takeaways Callout */}
          {activeLesson.keyTakeaways.length > 0 && (
            <section className="relative overflow-hidden rounded-2xl p-6 sm:p-7 space-y-4 border border-indigo-400/30 bg-gradient-to-br from-indigo-500/[0.14] via-[#0a1d32]/90 to-sky-500/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_14px_34px_-12px_rgba(99,102,241,0.28)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-indigo-400 via-sky-400 to-emerald-400"
              />
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-400/35 flex items-center justify-center shrink-0 shadow-[0_0_14px_rgba(99,102,241,0.35)]">
                  <Lightbulb className="w-4 h-4 text-indigo-200" />
                </div>
                <h2 className="text-base font-bold text-white tracking-tight">
                  Key Takeaways
                </h2>
              </div>
              <ul className="space-y-2.5">
                {activeLesson.keyTakeaways.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm text-slate-200 leading-relaxed"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-indigo-400 to-sky-400 shadow-[0_0_8px_rgba(129,140,248,0.8)] mt-2 shrink-0" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Previous / Next Navigation */}
          <footer className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
            {prevLesson ? (
              <button
                type="button"
                onClick={() => handleSelectLesson(prevLesson.id)}
                className="group flex items-center gap-3 px-4 py-3.5 rounded-2xl af-card af-card-hover text-left cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-indigo-300 group-hover:-translate-x-0.5 transition-transform shrink-0" />
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Previous Lesson
                  </div>
                  <div className="text-sm font-semibold text-white mt-0.5">
                    {prevLesson.title}
                  </div>
                </div>
              </button>
            ) : (
              <div />
            )}

            {nextLesson ? (
              <button
                type="button"
                onClick={() => handleSelectLesson(nextLesson.id)}
                className="group flex items-center justify-end gap-3 px-5 py-3.5 rounded-2xl bg-gradient-to-b from-indigo-500 to-[#5661d6] hover:from-indigo-400 hover:to-[#626ee3] border border-indigo-300/25 shadow-[0_8px_22px_-6px_rgba(99,102,241,0.6),inset_0_1px_0_rgba(255,255,255,0.22)] active:scale-[0.98] transition-all text-right cursor-pointer"
              >
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-100/80">
                    Next Lesson
                  </div>
                  <div className="text-sm font-semibold text-white mt-0.5">
                    {nextLesson.title}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-0.5 transition-transform shrink-0" />
              </button>
            ) : (
              <div />
            )}
          </footer>
        </article>
      </div>
    </div>
  );
};

export default CrashCourseView;
