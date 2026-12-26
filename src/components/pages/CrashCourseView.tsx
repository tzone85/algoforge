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
    return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  }
  if (lower.includes('log')) {
    return 'bg-blue-50 text-blue-800 border-blue-200';
  }
  if (lower.includes('n²') || lower.includes('n^2') || lower.includes('2^n')) {
    return 'bg-rose-50 text-rose-800 border-rose-200';
  }
  return 'bg-amber-50 text-amber-800 border-amber-200';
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
        <div className="af-card rounded-lg p-12 text-center text-slate-600">
          No crash course lessons available yet.
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6 items-start">
        {/* Left Sticky Curriculum Sidebar */}
        <aside className="lg:sticky lg:top-20 lg:max-h-[calc(100vh-6.5rem)] overflow-y-auto af-card rounded-lg p-3.5">
          <div className="flex items-center justify-between gap-2 px-2 pb-3 mb-2.5 border-b border-slate-200">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-md bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
                <BookOpen className="w-3.5 h-3.5 text-blue-700" />
              </div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-900 truncate">
                DS Crash Course
              </h2>
            </div>
            <span className="px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-slate-100 border border-slate-200 text-slate-700 tabular-nums shrink-0">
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
                  className={`relative w-full text-left pl-3 pr-2.5 py-2.5 rounded-md transition-colors flex items-start gap-2.5 cursor-pointer border ${
                    isActive
                      ? 'bg-blue-50 border-blue-200 text-slate-900'
                      : 'bg-transparent border-transparent text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-blue-700"
                    />
                  )}

                  <span
                    className={`w-6 h-6 rounded text-[11px] font-mono font-semibold tabular-nums flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                      isActive
                        ? 'bg-blue-700 text-white'
                        : 'bg-slate-100 text-slate-600 border border-slate-200'
                    }`}
                  >
                    {String(lesson.order).padStart(2, '0')}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-[13px] font-semibold leading-snug line-clamp-2 ${
                        isActive ? 'text-blue-900' : 'text-slate-800'
                      }`}
                    >
                      {lesson.title}
                    </div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-[11px] text-slate-500 truncate">
                        {lesson.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
                        <Clock className="w-2.5 h-2.5 text-slate-500" />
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
        <article className="space-y-5 min-w-0">
          {/* Lesson Header */}
          <header className="af-card rounded-lg p-6 sm:p-7">
            <div className="flex flex-wrap items-center gap-2 mb-3.5">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-mono font-semibold tabular-nums bg-blue-50 text-blue-800 border border-blue-200">
                Lesson {String(activeLesson.order).padStart(2, '0')} /{' '}
                {String(sortedLessons.length).padStart(2, '0')}
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                {activeLesson.category}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-mono tabular-nums bg-slate-50 text-slate-600 border border-slate-200">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                {activeLesson.durationLabel}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {activeLesson.title}
            </h1>
            <p className="text-base font-medium text-blue-700 mt-1.5">
              {activeLesson.subtitle}
            </p>
            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed mt-4 pt-4 border-t border-slate-200">
              {activeLesson.summary}
            </p>
          </header>

          {/* Lesson Sections */}
          <div className="space-y-4">
            {activeLesson.sections.map((section, idx) => {
              const codeKey = `${activeLesson.id}-sec-${idx}`;
              const isCopied = copiedKey === codeKey;
              return (
                <section
                  key={codeKey}
                  className="af-card rounded-lg p-6 space-y-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded bg-blue-50 border border-blue-200 text-[11px] font-mono font-semibold text-blue-800 tabular-nums flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <h2 className="text-lg font-semibold text-slate-900 tracking-tight">
                      {section.heading}
                    </h2>
                  </div>

                  <div className="space-y-3 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                    {section.body.split('\n\n').map((paragraph, pIdx) => (
                      <p key={pIdx} className="whitespace-pre-line">
                        {paragraph}
                      </p>
                    ))}
                  </div>

                  {section.code && (
                    <div className="rounded-lg overflow-hidden bg-slate-50 border border-slate-200 mt-4">
                      <div className="flex items-center justify-between px-4 py-2 bg-slate-100/80 border-b border-slate-200">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-700">
                          <Code2 className="w-3.5 h-3.5 text-slate-500" />
                          {section.code.language}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyCode(codeKey, section.code!.snippet)
                          }
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium border transition-colors cursor-pointer ${
                            isCopied
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 border-slate-300'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-700" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-slate-500" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="p-4 overflow-x-auto text-xs sm:text-[13px] font-mono text-slate-800 leading-relaxed bg-slate-50">
                        <code>{section.code.snippet}</code>
                      </pre>
                    </div>
                  )}
                </section>
              );
            })}
          </div>

          {/* Big-O Complexity Table */}
          {activeLesson.complexityTable &&
            activeLesson.complexityTable.length > 0 && (
              <section className="af-card rounded-lg p-6 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-md bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
                      <Table2 className="w-4 h-4 text-blue-700" />
                    </div>
                    <h2 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight">
                      Big-O Time Complexity Reference
                    </h2>
                  </div>
                  <span className="hidden sm:inline-flex px-2.5 py-0.5 rounded text-xs font-mono text-slate-600 bg-slate-100 border border-slate-200 tabular-nums">
                    {activeLesson.complexityTable.length} operations
                  </span>
                </div>

                <div className="overflow-x-auto rounded-md border border-slate-200">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                        <th className="py-2.5 px-4 font-semibold">Operation</th>
                        <th className="py-2.5 px-4 font-semibold">
                          Average Case
                        </th>
                        <th className="py-2.5 px-4 font-semibold">
                          Worst Case
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-sm bg-white">
                      {activeLesson.complexityTable.map((row, idx) => (
                        <tr
                          key={idx}
                          className="hover:bg-slate-50 transition-colors"
                        >
                          <td className="py-3 px-4 font-medium text-slate-900">
                            {row.operation}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-block font-mono text-xs font-semibold tabular-nums px-2 py-0.5 rounded border ${getComplexityBadgeClass(
                                row.average,
                              )}`}
                            >
                              {row.average}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-block font-mono text-xs font-semibold tabular-nums px-2 py-0.5 rounded border ${getComplexityBadgeClass(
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
            <section className="rounded-lg p-6 space-y-3.5 bg-blue-50/70 border border-blue-200 border-l-4 border-l-blue-700">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md bg-white border border-blue-200 flex items-center justify-center shrink-0">
                  <Lightbulb className="w-4 h-4 text-blue-700" />
                </div>
                <h2 className="text-base font-semibold text-slate-900 tracking-tight">
                  Key Takeaways
                </h2>
              </div>
              <ul className="space-y-2">
                {activeLesson.keyTakeaways.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-700 mt-2 shrink-0" />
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
                className="group flex items-center gap-3 px-4 py-3 rounded-lg af-card af-card-hover text-left cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-slate-500 group-hover:text-slate-900 transition-colors shrink-0" />
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Previous Lesson
                  </div>
                  <div className="text-sm font-semibold text-slate-900 mt-0.5">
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
                className="group flex items-center justify-end gap-3 px-5 py-3 rounded-lg bg-blue-700 hover:bg-blue-800 text-white transition-colors text-right cursor-pointer"
              >
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-100">
                    Next Lesson
                  </div>
                  <div className="text-sm font-semibold text-white mt-0.5">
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
