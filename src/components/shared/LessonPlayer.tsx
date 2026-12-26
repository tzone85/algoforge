import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  FileText,
  Layers,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Trash2,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ArchitectureDiagram, PlayerChapter } from '../../shared/suiteTypes';
import { ArchitectureDiagramView } from './ArchitectureDiagramView';

export interface LessonPlayerProps {
  playerKey: string;
  title: string;
  chapters: PlayerChapter[];
  diagram?: ArchitectureDiagram;
}

type PlayerMode = 'walkthrough' | 'video';

const PLAYBACK_SPEEDS = [0.75, 1, 1.25, 1.5, 2] as const;

interface ParsedVideoSource {
  kind: 'embed' | 'direct';
  src: string;
  providerLabel: string;
}

function formatTime(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function readStoredVideoUrl(playerKey: string): string {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return '';
    return window.localStorage.getItem(`algoforge_video_${playerKey}`) ?? '';
  } catch {
    return '';
  }
}

function writeStoredVideoUrl(playerKey: string, url: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const storageKey = `algoforge_video_${playerKey}`;
    if (url) {
      window.localStorage.setItem(storageKey, url);
    } else {
      window.localStorage.removeItem(storageKey);
    }
  } catch {
    // Ignore storage quota or restricted-mode errors
  }
}

function parseVideoUrl(rawUrl: string): ParsedVideoSource | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

  // YouTube
  if (host === 'youtube.com' || host === 'm.youtube.com') {
    let videoId = parsed.searchParams.get('v') ?? '';
    if (!videoId && parsed.pathname.startsWith('/embed/')) {
      videoId = parsed.pathname.split('/')[2] ?? '';
    }
    if (!videoId && parsed.pathname.startsWith('/shorts/')) {
      videoId = parsed.pathname.split('/')[2] ?? '';
    }
    if (videoId && /^[a-zA-Z0-9_-]{6,}$/.test(videoId)) {
      return {
        kind: 'embed',
        src: `https://www.youtube.com/embed/${videoId}`,
        providerLabel: 'YouTube',
      };
    }
  }

  if (host === 'youtu.be') {
    const videoId = parsed.pathname.replace(/^\/+/, '').split('/')[0] ?? '';
    if (videoId && /^[a-zA-Z0-9_-]{6,}$/.test(videoId)) {
      return {
        kind: 'embed',
        src: `https://www.youtube.com/embed/${videoId}`,
        providerLabel: 'YouTube',
      };
    }
  }

  // Vimeo
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const segments = parsed.pathname.split('/').filter(Boolean);
    const numericId = [...segments].reverse().find((seg) => /^\d+$/.test(seg));
    if (numericId) {
      return {
        kind: 'embed',
        src: `https://player.vimeo.com/video/${numericId}`,
        providerLabel: 'Vimeo',
      };
    }
  }

  // Direct video (MP4, WebM, Ogg, or generic HTTPS media URL)
  return {
    kind: 'direct',
    src: parsed.toString(),
    providerLabel: 'Direct Video',
  };
}

function cancelSpeech(): void {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore speechSynthesis errors in unsupported environments
  }
}

export function LessonPlayer({
  playerKey,
  title,
  chapters,
  diagram,
}: LessonPlayerProps) {
  const [mode, setMode] = useState<PlayerMode>('walkthrough');
  const [chapterIndex, setChapterIndex] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [narrationEnabled, setNarrationEnabled] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [showDiagram, setShowDiagram] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const [savedVideoUrl, setSavedVideoUrl] = useState<string>(() =>
    readStoredVideoUrl(playerKey),
  );
  const [videoInput, setVideoInput] = useState<string>(() =>
    readStoredVideoUrl(playerKey),
  );
  const [videoError, setVideoError] = useState<string>('');

  const copyTimeoutRef = useRef<number | null>(null);

  const isSpeechSupported = useMemo(
    () =>
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined',
    [],
  );

  // Reset state when switching lessons / playerKey
  useEffect(() => {
    cancelSpeech();
    setChapterIndex(0);
    setElapsedSec(0);
    setIsPlaying(false);
    setShowDiagram(false);
    setCopiedCode(false);
    const stored = readStoredVideoUrl(playerKey);
    setSavedVideoUrl(stored);
    setVideoInput(stored);
    setVideoError('');
  }, [playerKey]);

  // Ensure chapterIndex stays in bounds if chapters prop updates
  const safeChapterIndex =
    chapters.length > 0 ? Math.min(chapterIndex, chapters.length - 1) : 0;
  const activeChapter = chapters[safeChapterIndex] ?? null;
  const activeDuration = Math.max(1, activeChapter?.durationSec ?? 1);

  // Clear copy badge on chapter change or unmount
  useEffect(() => {
    setCopiedCode(false);
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
        copyTimeoutRef.current = null;
      }
    };
  }, [safeChapterIndex]);

  // Playback timer
  useEffect(() => {
    if (!isPlaying || mode !== 'walkthrough' || !activeChapter) {
      return;
    }

    const tickMs = 200;
    const stepSec = (tickMs / 1000) * playbackRate;

    const timerId = window.setInterval(() => {
      setElapsedSec((prev) => Math.min(activeDuration, prev + stepSec));
    }, tickMs);

    return () => {
      window.clearInterval(timerId);
    };
  }, [isPlaying, mode, activeChapter, activeDuration, playbackRate]);

  // Auto-advance to next chapter when current chapter finishes
  useEffect(() => {
    if (!isPlaying || mode !== 'walkthrough' || !activeChapter) {
      return;
    }
    if (elapsedSec >= activeDuration) {
      if (safeChapterIndex < chapters.length - 1) {
        setChapterIndex((idx) => Math.min(idx + 1, chapters.length - 1));
        setElapsedSec(0);
      } else {
        setIsPlaying(false);
      }
    }
  }, [
    elapsedSec,
    activeDuration,
    isPlaying,
    mode,
    activeChapter,
    safeChapterIndex,
    chapters.length,
  ]);

  // Voice narration lifecycle
  useEffect(() => {
    if (
      !narrationEnabled ||
      !isPlaying ||
      mode !== 'walkthrough' ||
      !activeChapter ||
      !isSpeechSupported
    ) {
      cancelSpeech();
      return;
    }

    cancelSpeech();
    try {
      const spokenText = `${activeChapter.title}. ${activeChapter.summary}. ${activeChapter.transcript}`;
      const utterance = new SpeechSynthesisUtterance(spokenText);
      utterance.rate = playbackRate;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore synthesis errors
    }

    return () => {
      cancelSpeech();
    };
  }, [narrationEnabled, isPlaying, mode, activeChapter, playbackRate, isSpeechSupported]);

  // Cancel speech on unmount
  useEffect(() => {
    return () => {
      cancelSpeech();
    };
  }, []);

  const handleTogglePlay = useCallback(() => {
    if (!activeChapter) return;
    if (!isPlaying) {
      if (safeChapterIndex === chapters.length - 1 && elapsedSec >= activeDuration) {
        setChapterIndex(0);
        setElapsedSec(0);
      } else if (elapsedSec >= activeDuration) {
        setElapsedSec(0);
      }
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  }, [activeChapter, isPlaying, safeChapterIndex, chapters.length, elapsedSec, activeDuration]);

  const handleSelectChapter = useCallback((index: number) => {
    cancelSpeech();
    setChapterIndex(index);
    setElapsedSec(0);
  }, []);

  const handlePrevChapter = useCallback(() => {
    if (elapsedSec > 3) {
      setElapsedSec(0);
      return;
    }
    if (safeChapterIndex > 0) {
      handleSelectChapter(safeChapterIndex - 1);
    } else {
      setElapsedSec(0);
    }
  }, [elapsedSec, safeChapterIndex, handleSelectChapter]);

  const handleNextChapter = useCallback(() => {
    if (safeChapterIndex < chapters.length - 1) {
      handleSelectChapter(safeChapterIndex + 1);
    }
  }, [safeChapterIndex, chapters.length, handleSelectChapter]);

  const handleScrub = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      setElapsedSec(ratio * activeDuration);
    },
    [activeDuration],
  );

  const handleScrubKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setElapsedSec((prev) => Math.min(activeDuration, prev + 5));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setElapsedSec((prev) => Math.max(0, prev - 5));
      }
    },
    [activeDuration],
  );

  const handleCopyCode = useCallback(async (code: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      }
      setCopiedCode(true);
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = window.setTimeout(() => {
        setCopiedCode(false);
        copyTimeoutRef.current = null;
      }, 1800);
    } catch {
      // Ignore clipboard failures
    }
  }, []);

  const handleModeChange = useCallback((nextMode: PlayerMode) => {
    if (nextMode !== 'walkthrough') {
      setIsPlaying(false);
      cancelSpeech();
    }
    setMode(nextMode);
  }, []);

  const handleSaveVideo = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = videoInput.trim();
      if (!trimmed) {
        setVideoError('Enter a YouTube, Vimeo, or direct MP4 URL.');
        return;
      }
      const parsed = parseVideoUrl(trimmed);
      if (!parsed) {
        setVideoError('Please enter a valid http:// or https:// video URL.');
        return;
      }
      setVideoError('');
      setSavedVideoUrl(trimmed);
      writeStoredVideoUrl(playerKey, trimmed);
    },
    [videoInput, playerKey],
  );

  const handleRemoveVideo = useCallback(() => {
    setSavedVideoUrl('');
    setVideoInput('');
    setVideoError('');
    writeStoredVideoUrl(playerKey, '');
  }, [playerKey]);

  const parsedVideo = useMemo(
    () => (savedVideoUrl ? parseVideoUrl(savedVideoUrl) : null),
    [savedVideoUrl],
  );

  const totalLessonSec = useMemo(
    () => chapters.reduce((sum, ch) => sum + Math.max(0, ch.durationSec), 0),
    [chapters],
  );

  const progressPct = Math.max(0, Math.min(100, (elapsedSec / activeDuration) * 100));

  return (
    <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
      {/* Header bar with title and mode toggle */}
      <div className="px-5 py-3.5 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-900 truncate">{title}</h2>
          {chapters.length > 0 && (
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {chapters.length} {chapters.length === 1 ? 'chapter' : 'chapters'} |{' '}
              {formatTime(totalLessonSec)} total
            </p>
          )}
        </div>

        <div
          className="inline-flex items-center p-1 bg-slate-100 border border-slate-200 rounded-lg"
          role="tablist"
          aria-label="Lesson player mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'walkthrough'}
            onClick={() => handleModeChange('walkthrough')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              mode === 'walkthrough'
                ? 'bg-white text-blue-700 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Interactive Walkthrough
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'video'}
            onClick={() => handleModeChange('video')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              mode === 'video'
                ? 'bg-white text-blue-700 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>Custom Video</span>
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 space-y-4">
        {mode === 'video' ? (
          <div className="space-y-4">
            <form
              onSubmit={handleSaveVideo}
              className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3"
            >
              <div className="flex flex-col gap-1">
                <label
                  htmlFor={`custom-video-url-${playerKey}`}
                  className="text-xs font-semibold text-slate-700"
                >
                  Custom Video URL (YouTube, Vimeo, or MP4)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    id={`custom-video-url-${playerKey}`}
                    type="url"
                    value={videoInput}
                    onChange={(e) => {
                      setVideoInput(e.target.value);
                      if (videoError) setVideoError('');
                    }}
                    placeholder="https://www.youtube.com/watch?v=... or https://example.com/video.mp4"
                    className="flex-1 min-w-[220px] px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors"
                  >
                    Save
                  </button>
                  {savedVideoUrl && (
                    <button
                      type="button"
                      onClick={handleRemoveVideo}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-md transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-slate-500" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
                {videoError && (
                  <p className="text-xs text-red-700 font-medium" role="alert">
                    {videoError}
                  </p>
                )}
              </div>
            </form>

            {parsedVideo ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Source: {parsedVideo.providerLabel}</span>
                  <span className="truncate max-w-md font-mono text-[11px]">
                    {savedVideoUrl}
                  </span>
                </div>
                <div className="w-full aspect-video rounded-lg overflow-hidden border border-slate-200 bg-slate-950">
                  {parsedVideo.kind === 'embed' ? (
                    <iframe
                      src={parsedVideo.src}
                      title={`${title} video`}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      key={parsedVideo.src}
                      src={parsedVideo.src}
                      controls
                      className="w-full h-full"
                    >
                      Your browser does not support HTML5 video playback.
                    </video>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 border border-dashed border-slate-300 rounded-lg p-8 text-center space-y-2">
                <Video className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-sm font-medium text-slate-700">
                  No custom video linked for this lesson yet
                </p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Paste a YouTube, Vimeo, or direct MP4 link above and click Save to attach
                  your own walkthrough recording. It will be remembered in this browser.
                </p>
              </div>
            )}
          </div>
        ) : !activeChapter ? (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 text-center text-sm text-slate-500">
            No walkthrough chapters are available for this lesson.
          </div>
        ) : (
          <>
            {/* Visual Stage */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200 text-[11px] font-semibold text-blue-700 tabular-nums">
                      Chapter {safeChapterIndex + 1} of {chapters.length}
                    </span>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {formatTime(activeChapter.durationSec)}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">
                    {activeChapter.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {activeChapter.summary}
                  </p>
                </div>

                {diagram && (
                  <button
                    type="button"
                    onClick={() => setShowDiagram((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors shrink-0 ${
                      showDiagram
                        ? 'bg-blue-700 text-white border-blue-700 hover:bg-blue-800'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>
                      {showDiagram ? 'Hide Architecture Diagram' : 'View Architecture Diagram'}
                    </span>
                  </button>
                )}
              </div>

              {/* Numbered key points */}
              {activeChapter.keyPoints.length > 0 && (
                <ol className="space-y-2 pt-1">
                  {activeChapter.keyPoints.map((point, idx) => (
                    <li
                      key={`${activeChapter.id}-kp-${idx}`}
                      className="flex items-start gap-2.5 text-sm text-slate-700"
                    >
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-semibold shrink-0 mt-0.5 tabular-nums">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{point}</span>
                    </li>
                  ))}
                </ol>
              )}

              {/* Optional code snippet */}
              {activeChapter.codeSnippet && (
                <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                  <div className="px-3.5 py-2 bg-slate-100/80 border-b border-slate-200 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                      <Code2 className="w-3.5 h-3.5 text-slate-500" />
                      <span className="uppercase tracking-wide font-mono text-[11px]">
                        {activeChapter.codeSnippet.language}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(activeChapter.codeSnippet!.code)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 transition-colors"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                          <span className="text-emerald-700">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-3.5 text-xs leading-relaxed text-slate-800 overflow-x-auto font-mono bg-white">
                    <code>{activeChapter.codeSnippet.code}</code>
                  </pre>
                </div>
              )}

              {/* Toggleable Architecture Diagram */}
              {diagram && showDiagram && (
                <div className="pt-1">
                  <ArchitectureDiagramView diagram={diagram} />
                </div>
              )}
            </div>

            {/* Transport Controls bar */}
            <div className="bg-white border border-slate-200 rounded-lg px-4 py-3 space-y-2.5">
              {/* Clickable progress scrubber bar */}
              <div
                role="slider"
                tabIndex={0}
                aria-label="Chapter progress"
                aria-valuemin={0}
                aria-valuemax={Math.round(activeDuration)}
                aria-valuenow={Math.round(elapsedSec)}
                onClick={handleScrub}
                onKeyDown={handleScrubKeyDown}
                className="w-full py-1.5 cursor-pointer group focus:outline-none"
              >
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden relative">
                  <div
                    className="h-full bg-blue-700 rounded-full transition-[width] duration-150"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Left: Playback controls + time */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrevChapter}
                    className="p-1.5 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors"
                    aria-label="Previous chapter"
                    title="Previous chapter"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 transition-colors"
                    aria-label={isPlaying ? 'Pause walkthrough' : 'Play walkthrough'}
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>Play</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleNextChapter}
                    disabled={safeChapterIndex >= chapters.length - 1}
                    className="p-1.5 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    aria-label="Next chapter"
                    title="Next chapter"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>

                  <span className="ml-1 text-xs font-medium text-slate-600 tabular-nums">
                    {formatTime(elapsedSec)} / {formatTime(activeDuration)}
                  </span>
                </div>

                {/* Right: Speed, Voice Narration, Transcript */}
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                    <span className="sr-only">Playback speed</span>
                    <select
                      aria-label="Playback speed"
                      value={playbackRate}
                      onChange={(e) => setPlaybackRate(Number(e.target.value))}
                      className="px-2 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 tabular-nums"
                    >
                      {PLAYBACK_SPEEDS.map((speed) => (
                        <option key={speed} value={speed}>
                          {speed}x
                        </option>
                      ))}
                    </select>
                  </label>

                  <button
                    type="button"
                    disabled={!isSpeechSupported}
                    onClick={() => setNarrationEnabled((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors disabled:opacity-45 disabled:cursor-not-allowed ${
                      narrationEnabled
                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                    title={
                      isSpeechSupported
                        ? 'Toggle browser voice narration'
                        : 'Voice narration is unavailable in this browser'
                    }
                    aria-pressed={narrationEnabled}
                  >
                    {narrationEnabled ? (
                      <Volume2 className="w-3.5 h-3.5" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5" />
                    )}
                    <span>Voice Narration</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowTranscript((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                      showTranscript
                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                    aria-expanded={showTranscript}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Transcript</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Clickable Chapter list pills */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Chapters
              </div>
              <div className="flex flex-wrap gap-2">
                {chapters.map((chapter, idx) => {
                  const isActive = idx === safeChapterIndex;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      onClick={() => handleSelectChapter(idx)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs transition-colors ${
                        isActive
                          ? 'bg-blue-700 text-white border-blue-700 font-semibold'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300 font-medium'
                      }`}
                    >
                      <span
                        className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-semibold tabular-nums ${
                          isActive
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="truncate max-w-[200px]">{chapter.title}</span>
                      <span
                        className={`text-[11px] tabular-nums ${
                          isActive ? 'text-blue-100' : 'text-slate-400'
                        }`}
                      >
                        {formatTime(chapter.durationSec)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Collapsible synced Transcript panel */}
            {showTranscript && (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                    <FileText className="w-3.5 h-3.5 text-blue-700" />
                    <span>
                      Transcript: Chapter {safeChapterIndex + 1} ({activeChapter.title})
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 tabular-nums">
                    {formatTime(elapsedSec)} / {formatTime(activeDuration)}
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {activeChapter.transcript}
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export default LessonPlayer;
