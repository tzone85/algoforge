import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Cpu,
  Database,
  FileText,
  Gauge,
  HelpCircle,
  Layers,
  Network,
  PlayCircle,
  Scale,
  Server,
} from 'lucide-react';
import type { DesignCaseStudy } from '../../shared/suiteTypes';
import { ArchitectureDiagramView } from './ArchitectureDiagramView';
import { LessonPlayer } from './LessonPlayer';

export interface SystemDesignWorkspaceProps {
  caseStudy: DesignCaseStudy;
  completed: boolean;
  scratchpad: string;
  onToggleComplete: (id: string) => void;
  onChangeScratchpad: (id: string, text: string) => void;
  onBack: () => void;
}

type RightPanelTab = 'diagram' | 'walkthrough' | 'scratchpad';

function getDifficultyBadgeClass(
  difficulty: DesignCaseStudy['difficulty'],
): string {
  switch (difficulty) {
    case 'Medium':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Hard':
      return 'bg-orange-50 text-orange-800 border-orange-200';
    case 'Very Hard':
      return 'bg-rose-50 text-rose-800 border-rose-200';
  }
}

function getHttpMethodBadgeClass(method: string): string {
  switch (method.toUpperCase()) {
    case 'GET':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'POST':
      return 'bg-blue-50 text-blue-800 border-blue-200';
    case 'PUT':
    case 'PATCH':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'DELETE':
      return 'bg-rose-50 text-rose-800 border-rose-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

function parseEndpoint(endpoint: string): { method: string | null; rest: string } {
  const match = endpoint.trim().match(/^(GET|POST|PUT|PATCH|DELETE|WS|GRPC|RPC)\s+(.+)$/i);
  if (!match) {
    return { method: null, rest: endpoint };
  }
  return { method: match[1].toUpperCase(), rest: match[2] };
}

const SCRATCHPAD_TEMPLATE = `1. Functional Requirements
- 

2. Non-Functional Requirements (Latency, Availability, Consistency)
- 

3. Back-of-the-Envelope Estimates
- Read/Write QPS:
- Storage (5 years):

4. High-Level Architecture & Data Flow
- 

5. Bottlenecks & Scaling Strategy
- `;

export const SystemDesignWorkspace: React.FC<SystemDesignWorkspaceProps> = ({
  caseStudy,
  completed,
  scratchpad,
  onToggleComplete,
  onChangeScratchpad,
  onBack,
}) => {
  const [rightTab, setRightTab] = useState<RightPanelTab>('diagram');
  const [openQuestionIndexes, setOpenQuestionIndexes] = useState<number[]>([0]);

  const toggleQuestion = (index: number) => {
    setOpenQuestionIndexes((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
    );
  };

  const allQuestionsOpen =
    caseStudy.clarifyingQuestions.length > 0 &&
    openQuestionIndexes.length === caseStudy.clarifyingQuestions.length;

  const handleToggleAllQuestions = () => {
    if (allQuestionsOpen) {
      setOpenQuestionIndexes([]);
    } else {
      setOpenQuestionIndexes(caseStudy.clarifyingQuestions.map((_, idx) => idx));
    }
  };

  const handleInsertTemplate = () => {
    const next = scratchpad.trim()
      ? `${scratchpad.trimEnd()}\n\n${SCRATCHPAD_TEMPLATE}`
      : SCRATCHPAD_TEMPLATE;
    onChangeScratchpad(caseStudy.id, next);
  };

  const wordCount = scratchpad.trim()
    ? scratchpad.trim().split(/\s+/).length
    : 0;

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="af-card rounded-lg px-4 py-3.5 sm:px-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-semibold text-slate-900 truncate">
                {caseStudy.title}
              </h2>
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getDifficultyBadgeClass(
                  caseStudy.difficulty,
                )}`}
              >
                {caseStudy.difficulty}
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                {caseStudy.category}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggleComplete(caseStudy.id)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
            completed
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
              : 'bg-blue-700 text-white hover:bg-blue-800 border border-blue-700'
          }`}
        >
          {completed ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>Completed</span>
            </>
          ) : (
            <>
              <Circle className="w-4 h-4" />
              <span>Mark Completed</span>
            </>
          )}
        </button>
      </div>

      {/* Two-Column Desktop Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column: Specification & Analysis */}
        <div className="xl:col-span-5 space-y-5">
          {/* Problem Prompt */}
          <section className="af-card rounded-lg p-5">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-md bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
                <Cpu className="w-3.5 h-3.5 text-blue-700" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">
                Problem Prompt
              </h3>
            </div>
            <p className="text-sm leading-relaxed text-slate-700">
              {caseStudy.prompt}
            </p>
          </section>

          {/* Clarifying Questions & Answers */}
          <section className="af-card rounded-lg p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                  <HelpCircle className="w-3.5 h-3.5 text-slate-700" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Clarifying Questions &amp; Answers
                </h3>
              </div>
              {caseStudy.clarifyingQuestions.length > 0 && (
                <button
                  type="button"
                  onClick={handleToggleAllQuestions}
                  className="text-xs font-medium text-blue-700 hover:text-blue-800 cursor-pointer"
                >
                  {allQuestionsOpen ? 'Collapse All' : 'Expand All'}
                </button>
              )}
            </div>

            <div className="space-y-2">
              {caseStudy.clarifyingQuestions.map((item, idx) => {
                const isOpen = openQuestionIndexes.includes(idx);
                return (
                  <div
                    key={`${caseStudy.id}-cq-${idx}`}
                    className="border border-slate-200 rounded-md bg-white overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => toggleQuestion(idx)}
                      aria-expanded={isOpen}
                      className="w-full px-3.5 py-2.5 flex items-start justify-between gap-3 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <span className="text-xs sm:text-sm font-medium text-slate-900">
                        {item.question}
                      </span>
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-3.5 py-2.5 bg-slate-50 border-t border-slate-200 text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Capacity Estimates */}
          <section className="af-card rounded-lg p-5">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                <Gauge className="w-3.5 h-3.5 text-slate-700" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">
                Capacity Estimates
              </h3>
            </div>
            <ul className="space-y-2">
              {caseStudy.capacityEstimates.map((estimate, idx) => (
                <li
                  key={`${caseStudy.id}-cap-${idx}`}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-md px-3 py-2"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-700 shrink-0 mt-1.5" />
                  <span className="leading-relaxed">{estimate}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* API Endpoints */}
          <section className="af-card rounded-lg p-5">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                <Server className="w-3.5 h-3.5 text-slate-700" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">
                API Endpoints
              </h3>
            </div>
            <div className="space-y-2">
              {caseStudy.apiEndpoints.map((endpoint, idx) => {
                const { method, rest } = parseEndpoint(endpoint);
                return (
                  <div
                    key={`${caseStudy.id}-api-${idx}`}
                    className="flex items-start gap-2 bg-slate-50 border border-slate-200 rounded-md px-3 py-2 font-mono text-xs text-slate-800 overflow-x-auto"
                  >
                    {method && (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border shrink-0 ${getHttpMethodBadgeClass(
                          method,
                        )}`}
                      >
                        {method}
                      </span>
                    )}
                    <code className="break-all leading-5">{rest}</code>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Data Model */}
          <section className="af-card rounded-lg p-5">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                <Database className="w-3.5 h-3.5 text-slate-700" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">
                Data Model
              </h3>
            </div>
            <div className="space-y-2">
              {caseStudy.dataModel.map((schema, idx) => (
                <div
                  key={`${caseStudy.id}-dm-${idx}`}
                  className="bg-slate-50 border border-slate-200 rounded-md px-3 py-2.5 text-xs font-mono text-slate-800 leading-relaxed break-words"
                >
                  {schema}
                </div>
              ))}
            </div>
          </section>

          {/* Architecture Trade-offs */}
          <section className="af-card rounded-lg p-5">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                <Scale className="w-3.5 h-3.5 text-slate-700" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">
                Architecture Trade-offs
              </h3>
            </div>
            <ul className="space-y-2.5">
              {caseStudy.tradeoffs.map((tradeoff, idx) => (
                <li
                  key={`${caseStudy.id}-to-${idx}`}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700"
                >
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-700 shrink-0 mt-0.5 tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{tradeoff}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right Column: Interactive Tabbed Panel */}
        <div className="xl:col-span-7 xl:sticky xl:top-20 space-y-4">
          <div className="af-card rounded-lg overflow-hidden">
            {/* Tab Header */}
            <div
              role="tablist"
              aria-label="System design workspace panels"
              className="flex flex-wrap items-center border-b border-slate-200 bg-slate-50 px-2 pt-2 gap-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === 'diagram'}
                onClick={() => setRightTab('diagram')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-t-md border-b-2 transition-colors cursor-pointer ${
                  rightTab === 'diagram'
                    ? 'bg-white text-blue-700 border-blue-700'
                    : 'text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Network className="w-3.5 h-3.5" />
                <span>Architecture Diagram</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={rightTab === 'walkthrough'}
                onClick={() => setRightTab('walkthrough')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-t-md border-b-2 transition-colors cursor-pointer ${
                  rightTab === 'walkthrough'
                    ? 'bg-white text-blue-700 border-blue-700'
                    : 'text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <PlayCircle className="w-3.5 h-3.5" />
                <span>Interactive Walkthrough</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={rightTab === 'scratchpad'}
                onClick={() => setRightTab('scratchpad')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-t-md border-b-2 transition-colors cursor-pointer ${
                  rightTab === 'scratchpad'
                    ? 'bg-white text-blue-700 border-blue-700'
                    : 'text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Design Scratchpad</span>
              </button>
            </div>

            {/* Tab Content */}
            <div className="p-4 sm:p-5 bg-white">
              {rightTab === 'diagram' && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <Layers className="w-3.5 h-3.5 text-slate-500" />
                    <span>
                      Select any component node in the diagram to inspect its role and connections.
                    </span>
                  </div>
                  <ArchitectureDiagramView diagram={caseStudy.architectureDiagram} />
                </div>
              )}

              {rightTab === 'walkthrough' && (
                <LessonPlayer
                  playerKey={`design_${caseStudy.id}`}
                  title={caseStudy.title}
                  chapters={caseStudy.walkthroughChapters}
                  diagram={caseStudy.architectureDiagram}
                />
              )}

              {rightTab === 'scratchpad' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900">
                        Design Scratchpad
                      </h4>
                      <p className="text-xs text-slate-500">
                        Draft requirements, capacity math, schemas, and failure modes. Notes save automatically.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleInsertTemplate}
                        className="px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        Insert Outline
                      </button>
                      {scratchpad.length > 0 && (
                        <button
                          type="button"
                          onClick={() => onChangeScratchpad(caseStudy.id, '')}
                          className="px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  <textarea
                    value={scratchpad}
                    onChange={(e) => onChangeScratchpad(caseStudy.id, e.target.value)}
                    placeholder="Write your system design notes, QPS estimates, API contracts, and scaling trade-offs here..."
                    aria-label="Design Scratchpad"
                    rows={18}
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:border-blue-700 focus:ring-2 focus:ring-blue-100 outline-none p-3.5 text-sm font-mono text-slate-900 leading-relaxed resize-y transition-colors"
                  />

                  <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                    <span>Saved automatically to browser storage</span>
                    <span>
                      {wordCount} {wordCount === 1 ? 'word' : 'words'} / {scratchpad.length} chars
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemDesignWorkspace;
