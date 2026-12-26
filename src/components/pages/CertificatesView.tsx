import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  MessageSquare,
  Printer,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import type { BehavioralTopic, ProductTrackId } from '../../shared/suiteTypes';

export interface TrackProgressSummary {
  id: ProductTrackId;
  name: string;
  completedItems: number;
  totalItems: number;
  quizBestScore?: number;
}

export interface CertificatesViewProps {
  trackSummaries: TrackProgressSummary[];
  behavioralTopics: BehavioralTopic[];
  onOpenTrack: (trackId: ProductTrackId) => void;
}

type SubTab = 'certificates' | 'behavioral';

const CANDIDATE_NAME_KEY = 'algoforge_candidate_name';
const SCRATCHPAD_PREFIX = 'algoforge_behavioral_scratchpad_';

function readStorage(key: string): string {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return '';
    return window.localStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
}

function writeStorage(key: string, value: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors in restricted environments
  }
}

function buildVerificationId(trackId: ProductTrackId, candidateName: string): string {
  const seed = `${trackId}:${candidateName.trim().toLowerCase() || 'candidate'}`;
  let hash = 5381;
  for (let i = 0; i < seed.length; i += 1) {
    hash = ((hash << 5) + hash + seed.charCodeAt(i)) >>> 0;
  }
  const hex = hash.toString(16).toUpperCase().padStart(8, '0');
  return `AF-${trackId.toUpperCase()}-${hex}`;
}

export const CertificatesView: React.FC<CertificatesViewProps> = ({
  trackSummaries,
  behavioralTopics,
  onOpenTrack,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('certificates');
  const [candidateName, setCandidateName] = useState<string>(() =>
    readStorage(CANDIDATE_NAME_KEY)
  );
  const [previewTrackId, setPreviewTrackId] = useState<ProductTrackId>(
    () => trackSummaries[0]?.id ?? 'algorithms'
  );
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    () => behavioralTopics[0]?.id ?? ''
  );
  const [scratchpadMap, setScratchpadMap] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const topic of behavioralTopics) {
      initial[topic.id] = readStorage(`${SCRATCHPAD_PREFIX}${topic.id}`);
    }
    return initial;
  });

  useEffect(() => {
    writeStorage(CANDIDATE_NAME_KEY, candidateName);
  }, [candidateName]);

  useEffect(() => {
    if (
      trackSummaries.length > 0 &&
      !trackSummaries.some((t) => t.id === previewTrackId)
    ) {
      setPreviewTrackId(trackSummaries[0].id);
    }
  }, [trackSummaries, previewTrackId]);

  useEffect(() => {
    if (
      behavioralTopics.length > 0 &&
      !behavioralTopics.some((t) => t.id === selectedTopicId)
    ) {
      setSelectedTopicId(behavioralTopics[0].id);
    }
  }, [behavioralTopics, selectedTopicId]);

  useEffect(() => {
    setScratchpadMap((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const topic of behavioralTopics) {
        if (!(topic.id in next)) {
          next[topic.id] = readStorage(`${SCRATCHPAD_PREFIX}${topic.id}`);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [behavioralTopics]);

  const previewTrack = useMemo(
    () => trackSummaries.find((t) => t.id === previewTrackId) ?? trackSummaries[0],
    [trackSummaries, previewTrackId]
  );

  const selectedTopic = useMemo(
    () => behavioralTopics.find((t) => t.id === selectedTopicId) ?? behavioralTopics[0],
    [behavioralTopics, selectedTopicId]
  );

  const overallStats = useMemo(() => {
    let completedItems = 0;
    let totalItems = 0;
    let completedTracks = 0;
    for (const track of trackSummaries) {
      completedItems += track.completedItems;
      totalItems += track.totalItems;
      if (track.totalItems > 0 && track.completedItems >= track.totalItems) {
        completedTracks += 1;
      }
    }
    const pct = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
    return { completedItems, totalItems, completedTracks, pct };
  }, [trackSummaries]);

  const formattedDate = useMemo(
    () =>
      new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(new Date()),
    []
  );

  const handleScratchpadChange = (topicId: string, value: string) => {
    setScratchpadMap((prev) => ({ ...prev, [topicId]: value }));
    writeStorage(`${SCRATCHPAD_PREFIX}${topicId}`, value);
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  const displayName = candidateName.trim() || 'Candidate Name';
  const previewPct =
    previewTrack && previewTrack.totalItems > 0
      ? Math.min(100, Math.round((previewTrack.completedItems / previewTrack.totalItems) * 100))
      : 0;
  const isPreviewComplete =
    Boolean(previewTrack) &&
    previewTrack.totalItems > 0 &&
    previewTrack.completedItems >= previewTrack.totalItems;

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-slate-50 text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200 print:hidden">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              AlgoForge Suite Credentials
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Certificates, Progress & Behavioral Prep
            </h1>
            <p className="mt-1 text-sm text-slate-600 max-w-2xl">
              Track completion across all 7 engineering tracks, preview printable certificates,
              and prepare structured STAR stories for behavioral interviews.
            </p>
          </div>

          {/* Sub-tabs */}
          <div
            role="tablist"
            aria-label="Certificates and behavioral sections"
            className="inline-flex items-center p-1 rounded-lg bg-white border border-slate-200 self-start md:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeSubTab === 'certificates'}
              onClick={() => setActiveSubTab('certificates')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                activeSubTab === 'certificates'
                  ? 'bg-blue-700 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>Certificates & Progress</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeSubTab === 'behavioral'}
              onClick={() => setActiveSubTab('behavioral')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                activeSubTab === 'behavioral'
                  ? 'bg-blue-700 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Behavioral Interview Prep</span>
            </button>
          </div>
        </div>

        {/* Sub-tab 1: Certificates & Progress */}
        {activeSubTab === 'certificates' && (
          <div className="mt-6 space-y-6">
            {/* Top Controls: Candidate Name + Overall Metrics */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 print:hidden">
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-4">
                <label
                  htmlFor="candidate-name-input"
                  className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  <User className="w-3.5 h-3.5 text-blue-700" />
                  <span>Candidate Name (Displayed on Certificates)</span>
                </label>
                <input
                  id="candidate-name-input"
                  type="text"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  placeholder="Enter your full name"
                  className="mt-2 w-full px-3 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:bg-white focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
                />
                <p className="mt-1.5 text-xs text-slate-500">
                  Saved locally in your browser for all track certificates.
                </p>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Overall Completion
                  </span>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-slate-900 tabular-nums">
                      {overallStats.pct}%
                    </span>
                    <span className="text-xs text-slate-500 tabular-nums">
                      ({overallStats.completedItems} / {overallStats.totalItems} items)
                    </span>
                  </div>
                  <div className="mt-2.5 w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-700 rounded-full transition-all duration-300"
                      style={{ width: `${overallStats.pct}%` }}
                    />
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Tracks Completed
                  </span>
                  <div className="mt-2 flex items-baseline gap-1.5">
                    <span className="text-2xl font-bold text-slate-900 tabular-nums">
                      {overallStats.completedTracks}
                    </span>
                    <span className="text-sm text-slate-500 tabular-nums">
                      / {trackSummaries.length}
                    </span>
                  </div>
                  <span className="mt-2 text-xs text-slate-500">
                    Full curriculum mastery
                  </span>
                </div>

                <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Active Preview
                  </span>
                  <div className="mt-2 text-base font-semibold text-slate-900 truncate">
                    {previewTrack?.name ?? 'Select a Track'}
                  </div>
                  <span className="mt-2 text-xs text-blue-700 font-medium">
                    Ready to print or save as PDF
                  </span>
                </div>
              </div>
            </div>

            {/* Track Progress Grid */}
            <div className="print:hidden">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-semibold text-slate-900">
                  Engineering Tracks ({trackSummaries.length})
                </h2>
                <span className="text-xs text-slate-500">
                  Select any track to preview its formal certificate below
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {trackSummaries.map((track) => {
                  const pct =
                    track.totalItems > 0
                      ? Math.min(100, Math.round((track.completedItems / track.totalItems) * 100))
                      : 0;
                  const isComplete =
                    track.totalItems > 0 && track.completedItems >= track.totalItems;
                  const isSelected = previewTrack?.id === track.id;

                  return (
                    <div
                      key={track.id}
                      className={`bg-white rounded-lg border p-5 flex flex-col justify-between transition-colors ${
                        isSelected
                          ? 'border-blue-700 ring-1 ring-blue-700/20'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-base font-semibold text-slate-900">
                            {track.name}
                          </h3>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium shrink-0 ${
                              isComplete
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : track.completedItems > 0
                                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                  : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }`}
                          >
                            {isComplete && <CheckCircle2 className="w-3 h-3" />}
                            {isComplete
                              ? 'Completed'
                              : track.completedItems > 0
                                ? 'In Progress'
                                : 'Not Started'}
                          </span>
                        </div>

                        <div className="mt-4">
                          <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5 tabular-nums">
                            <span>
                              {track.completedItems} / {track.totalItems} items completed
                            </span>
                            <span className="font-semibold text-slate-900">{pct}%</span>
                          </div>
                          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                isComplete ? 'bg-emerald-600' : 'bg-blue-700'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>

                        {track.quizBestScore !== undefined && (
                          <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-xs text-slate-700">
                            <ShieldCheck className="w-3.5 h-3.5 text-blue-700" />
                            <span>
                              Quiz Best Score:{' '}
                              <strong className="font-semibold text-slate-900 tabular-nums">
                                {track.quizBestScore}%
                              </strong>
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenTrack(track.id)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 transition-colors cursor-pointer"
                        >
                          <span>Continue Track</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewTrackId(track.id)}
                          className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
                          }`}
                        >
                          <Award className="w-3.5 h-3.5" />
                          <span>Preview Certificate</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Interactive Certificate Preview Panel */}
            {previewTrack && (
              <section
                aria-label="Certificate preview"
                className="bg-white border border-slate-200 rounded-lg overflow-hidden"
              >
                <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 print:hidden">
                  <div className="flex items-center gap-2.5">
                    <Award className="w-5 h-5 text-blue-700" />
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">
                        Certificate Preview: {previewTrack.name}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {isPreviewComplete
                          ? 'Eligible for official certificate issuance.'
                          : `Preview mode (${previewPct}% completed). Complete all items to finalize full track mastery.`}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 transition-colors cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print / Save PDF</span>
                  </button>
                </div>

                {/* Formal Enterprise Certificate Surface */}
                <div className="p-6 sm:p-10 bg-slate-50 print:bg-white print:p-0">
                  <div className="max-w-4xl mx-auto bg-white border-2 border-slate-900 p-2 shadow-sm print:shadow-none">
                    <div className="border border-slate-300 px-8 py-10 sm:px-14 sm:py-12">
                      {/* Certificate Top Bar */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
                        <div className="flex items-center gap-3">
                          <span className="flex items-center justify-center w-10 h-10 rounded-md bg-slate-900 text-white">
                            <Award className="w-5 h-5" />
                          </span>
                          <div>
                            <div className="text-base font-bold tracking-tight text-slate-900">
                              AlgoForge
                            </div>
                            <div className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                              Technical Preparation Suite
                            </div>
                          </div>
                        </div>
                        <div className="text-left sm:text-right">
                          <div className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            Verification ID
                          </div>
                          <div className="mt-0.5 text-xs font-mono font-semibold text-slate-900">
                            {buildVerificationId(previewTrack.id, displayName)}
                          </div>
                        </div>
                      </div>

                      {/* Certificate Body */}
                      <div className="py-10 text-center">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">
                          Certificate of Achievement
                        </p>
                        <p className="mt-4 text-sm text-slate-600">
                          This certifies that
                        </p>
                        <h3 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                          {displayName}
                        </h3>
                        <div className="mt-4 mx-auto w-24 h-0.5 bg-blue-700" />
                        <p className="mt-6 text-sm text-slate-600">
                          has demonstrated technical proficiency in the
                        </p>
                        <h4 className="mt-2 text-xl sm:text-2xl font-bold text-slate-900">
                          {previewTrack.name} Track
                        </h4>
                        <p className="mt-3 text-xs text-slate-500">
                          Progress Recorded: {previewTrack.completedItems} of{' '}
                          {previewTrack.totalItems} curriculum items ({previewPct}%)
                          {previewTrack.quizBestScore !== undefined
                            ? ` | Highest Quiz Score: ${previewTrack.quizBestScore}%`
                            : ''}
                        </p>
                      </div>

                      {/* Certificate Footer */}
                      <div className="pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center sm:text-left">
                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Issue Date
                          </div>
                          <div className="mt-1 text-sm font-semibold text-slate-900">
                            {formattedDate}
                          </div>
                        </div>

                        <div className="sm:text-center">
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Credential Status
                          </div>
                          <div className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                            <ShieldCheck className="w-4 h-4 text-blue-700" />
                            <span>{isPreviewComplete ? 'Verified Complete' : 'In Progress Preview'}</span>
                          </div>
                        </div>

                        <div className="sm:text-right">
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Issuing Authority
                          </div>
                          <div className="mt-1 text-sm font-semibold text-slate-900">
                            AlgoForge Curriculum Board
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>
        )}

        {/* Sub-tab 2: Behavioral Interview Prep */}
        {activeSubTab === 'behavioral' && (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Sidebar */}
            <aside className="lg:col-span-4 space-y-3">
              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Behavioral Topics ({behavioralTopics.length})
                  </span>
                  <BookOpen className="w-4 h-4 text-slate-400" />
                </div>

                {behavioralTopics.length === 0 ? (
                  <div className="p-6 text-sm text-slate-500 text-center">
                    No behavioral topics available.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {behavioralTopics.map((topic) => {
                      const isSelected = selectedTopic?.id === topic.id;
                      const hasNotes = Boolean((scratchpadMap[topic.id] ?? '').trim());
                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => setSelectedTopicId(topic.id)}
                          className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-blue-50 border-l-2 border-l-blue-700'
                              : 'bg-white hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                              {topic.category}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                              <Clock className="w-3 h-3" />
                              {topic.durationLabel}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center justify-between gap-2">
                            <span
                              className={`text-sm font-semibold ${
                                isSelected ? 'text-blue-700' : 'text-slate-900'
                              }`}
                            >
                              {topic.title}
                            </span>
                            {hasNotes && (
                              <span
                                title="Saved STAR notes"
                                className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0"
                              >
                                Notes
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </aside>

            {/* Main Behavioral Topic Content */}
            <main className="lg:col-span-8 space-y-6">
              {selectedTopic ? (
                <>
                  {/* Overview Card */}
                  <div className="bg-white border border-slate-200 rounded-lg p-6">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                        {selectedTopic.category}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-slate-50 text-slate-600 border border-slate-200">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {selectedTopic.durationLabel}
                      </span>
                    </div>
                    <h2 className="mt-3 text-xl font-bold text-slate-900">
                      {selectedTopic.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {selectedTopic.summary}
                    </p>
                  </div>

                  {/* STAR Framework Steps */}
                  <div className="bg-white border border-slate-200 rounded-lg p-6">
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-900">
                      STAR Framework Steps
                    </h3>
                    <ol className="mt-4 space-y-3">
                      {selectedTopic.frameworkSteps.map((step, index) => (
                        <li
                          key={index}
                          className="flex items-start gap-3 p-3 rounded-md bg-slate-50 border border-slate-200"
                        >
                          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-700 text-white text-xs font-bold shrink-0 mt-0.5">
                            {index + 1}
                          </span>
                          <span className="text-sm text-slate-700 leading-relaxed">
                            {step}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Sample Prompts & Strong Signals */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white border border-slate-200 rounded-lg p-6">
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-900">
                        Sample Interview Prompts
                      </h3>
                      <ul className="mt-4 space-y-2.5">
                        {selectedTopic.samplePrompts.map((prompt, index) => (
                          <li
                            key={index}
                            className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-700 shrink-0 mt-2" />
                            <span>{prompt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-lg p-6">
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-900">
                        Strong Hiring Signals
                      </h3>
                      <ul className="mt-4 space-y-2.5">
                        {selectedTopic.strongSignals.map((signal, index) => (
                          <li
                            key={index}
                            className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                          >
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{signal}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Personal STAR Story Scratchpad */}
                  <div className="bg-white border border-slate-200 rounded-lg p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="behavioral-scratchpad"
                        className="flex items-center gap-2 text-sm font-semibold text-slate-900"
                      >
                        <FileText className="w-4 h-4 text-blue-700" />
                        <span>Personal STAR Story Scratchpad</span>
                      </label>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500">
                          Auto-saved per topic
                        </span>
                        {(scratchpadMap[selectedTopic.id] ?? '').length > 0 && (
                          <button
                            type="button"
                            onClick={() => handleScratchpadChange(selectedTopic.id, '')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Clear</span>
                          </button>
                        )}
                      </div>
                    </div>
                    <textarea
                      id="behavioral-scratchpad"
                      rows={7}
                      value={scratchpadMap[selectedTopic.id] ?? ''}
                      onChange={(e) =>
                        handleScratchpadChange(selectedTopic.id, e.target.value)
                      }
                      placeholder="Draft your Situation, Task, Action, and measurable Result for this topic..."
                      className="mt-3 w-full px-3.5 py-3 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:bg-white focus:border-blue-700 focus:ring-1 focus:ring-blue-700 resize-y"
                    />
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-500 tabular-nums">
                      <span>
                        {(scratchpadMap[selectedTopic.id] ?? '')
                          .trim()
                          .split(/\s+/)
                          .filter(Boolean).length}{' '}
                        words
                      </span>
                      <span>
                        {(scratchpadMap[selectedTopic.id] ?? '').length} characters
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="bg-white border border-slate-200 rounded-lg p-10 text-center text-sm text-slate-500">
                  Select a behavioral topic from the sidebar to review the STAR framework and
                  draft your stories.
                </div>
              )}
            </main>
          </div>
        )}
      </div>
    </div>
  );
};

export default CertificatesView;
