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
    return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
  }
  if (lower.includes('log')) {
    return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
  }
  if (lower.includes('n²') || lower.includes('n^2') || lower.includes('2^n')) {
    return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
  }
  return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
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
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-slate-400">
        No crash course lessons available yet.
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-6 items-start">
        {/* Left Sidebar */}
        <aside className="lg:sticky lg:top-22 lg:max-h-[calc(100vh-7rem)] overflow-y-auto bg-[#001528]/90 border border-slate-700/50 rounded-2xl p-3.5 shadow-lg shadow-black/20">
          <div className="flex items-center justify-between px-2 pb-3 mb-2 border-b border-slate-700/40">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#818cf8]" />
              <h2 className="text-sm font-bold text-white tracking-tight">
                Data Structures Crash Course
              </h2>
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              {sortedLessons.length} lessons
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
                  className={`w-full text-left px-3 py-2.5 rounded-xl transition-all flex items-start gap-3 cursor-pointer border ${
                    isActive
                      ? 'bg-[#15314b] border-[#626ee3]/60 text-white shadow-sm'
                      : 'bg-transparent border-transparent text-slate-300 hover:bg-[#15314b]/50 hover:text-white'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-md text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                      isActive
                        ? 'bg-[#626ee3] text-white'
                        : 'bg-[#02203c] text-slate-400 border border-slate-700/50'
                    }`}
                  >
                    {String(lesson.order).padStart(2, '0')}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold leading-snug line-clamp-2">
                      {lesson.title}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[11px] text-slate-400 truncate">
                        {lesson.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#001528] text-slate-300 border border-slate-700/40 shrink-0">
                        <Clock className="w-2.5 h-2.5 text-[#818cf8]" />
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
          {/* Lesson Hero */}
          <header className="bg-gradient-to-br from-[#15314b] to-[#0c233a] border border-slate-700/50 rounded-2xl p-6 sm:p-8 shadow-lg shadow-black/20">
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-md bg-[#626ee3]/20 text-[#a5b4fc] border border-[#626ee3]/40">
                Lesson {String(activeLesson.order).padStart(2, '0')}
              </span>
              <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-[#001528]/80 text-slate-300 border border-slate-700/50">
                {activeLesson.category}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded-md bg-[#001528]/80 text-slate-300 border border-slate-700/50">
                <Clock className="w-3.5 h-3.5 text-[#818cf8]" />
                {activeLesson.durationLabel}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {activeLesson.title}
            </h1>
            <p className="text-base text-[#a5b4fc] font-medium mt-1.5">
              {activeLesson.subtitle}
            </p>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed mt-4 pt-4 border-t border-slate-700/40">
              {activeLesson.summary}
            </p>
          </header>

          {/* Lesson Sections */}
          <div className="space-y-5">
            {activeLesson.sections.map((section, idx) => {
              const codeKey = `${activeLesson.id}-sec-${idx}`;
              const isCopied = copiedKey === codeKey;
              return (
                <section
                  key={codeKey}
                  className="bg-[#15314b]/65 border border-slate-700/45 rounded-2xl p-6 space-y-4"
                >
                  <h2 className="text-lg font-bold text-white tracking-tight">
                    {section.heading}
                  </h2>

                  <div className="space-y-3 text-sm sm:text-[15px] text-slate-200 leading-relaxed">
                    {section.body.split('\n\n').map((paragraph, pIdx) => (
                      <p key={pIdx} className="whitespace-pre-line">
                        {paragraph}
                      </p>
                    ))}
                  </div>

                  {section.code && (
                    <div className="rounded-xl overflow-hidden bg-[#001528] border border-slate-700/60 mt-3">
                      <div className="flex items-center justify-between px-4 py-2 bg-[#011a31] border-b border-slate-700/50">
                        <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-slate-400">
                          <Code2 className="w-3.5 h-3.5 text-[#818cf8]" />
                          {section.code.language}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyCode(codeKey, section.code!.snippet)
                          }
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-slate-300 hover:text-white bg-[#15314b]/70 hover:bg-[#1c3d5c] border border-slate-700/50 transition-colors cursor-pointer"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="text-emerald-300">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="p-4 overflow-x-auto text-xs sm:text-sm font-mono text-slate-100 leading-relaxed">
                        <code>{section.code.snippet}</code>
                      </pre>
                    </div>
                  )}
                </section>
              );
            })}
          </div>

          {/* Complexity Table */}
          {activeLesson.complexityTable &&
            activeLesson.complexityTable.length > 0 && (
              <section className="bg-[#15314b]/65 border border-slate-700/45 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Table2 className="w-5 h-5 text-[#818cf8]" />
                  <h2 className="text-lg font-bold text-white">
                    Big-O Time Complexity Cheat Sheet
                  </h2>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-700/50">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#001528] text-xs uppercase tracking-wider text-slate-400 border-b border-slate-700/50">
                        <th className="py-3 px-4 font-semibold">Operation</th>
                        <th className="py-3 px-4 font-semibold">Average Case</th>
                        <th className="py-3 px-4 font-semibold">Worst Case</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/40 text-sm">
                      {activeLesson.complexityTable.map((row, idx) => (
                        <tr
                          key={idx}
                          className="bg-[#02203c]/40 hover:bg-[#1c3d5c]/40 transition-colors"
                        >
                          <td className="py-3 px-4 font-medium text-slate-100">
                            {row.operation}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-block font-mono text-xs font-semibold px-2.5 py-0.5 rounded-md border ${getComplexityBadgeClass(
                                row.average,
                              )}`}
                            >
                              {row.average}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-block font-mono text-xs font-semibold px-2.5 py-0.5 rounded-md border ${getComplexityBadgeClass(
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

          {/* Key Takeaways Callout */}
          {activeLesson.keyTakeaways.length > 0 && (
            <section className="bg-[#626ee3]/10 border border-[#626ee3]/35 rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-[#a5b4fc]">
                <Lightbulb className="w-5 h-5" />
                <h2 className="text-base font-bold text-white">
                  Key Takeaways
                </h2>
              </div>
              <ul className="space-y-2.5">
                {activeLesson.keyTakeaways.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-slate-200 leading-relaxed"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#818cf8] mt-2 shrink-0" />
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
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#15314b]/80 hover:bg-[#1c3d5c] border border-slate-700/50 hover:border-[#626ee3]/60 transition-all text-left cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-[#818cf8] shrink-0" />
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-slate-400">
                    Previous Lesson
                  </div>
                  <div className="text-sm font-semibold text-white">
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
                className="flex items-center justify-end gap-3 px-4 py-3 rounded-xl bg-[#626ee3] hover:bg-[#7480f0] transition-all text-right shadow-md shadow-[#626ee3]/25 cursor-pointer"
              >
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-indigo-200">
                    Next Lesson
                  </div>
                  <div className="text-sm font-semibold text-white">
                    {nextLesson.title}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-white shrink-0" />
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
