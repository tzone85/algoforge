import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ArchitectureDiagramView } from '../src/components/shared/ArchitectureDiagramView';
import { LessonPlayer } from '../src/components/shared/LessonPlayer';
import { SystemDesignWorkspace } from '../src/components/shared/SystemDesignWorkspace';
import { FrontendSandboxView } from '../src/components/shared/FrontendSandboxView';
import { TrackHubView } from '../src/components/shared/TrackHubView';
import { CertificatesView } from '../src/components/pages/CertificatesView';
import {
  BEHAVIORAL_TOPICS,
  SPECIALIZED_TRACKS,
  TRACK_BY_ID,
} from '../src/data/suite';
import type { ArchitectureDiagram, PlayerChapter, SuiteProgress } from '../src/shared/suiteTypes';
import App from '../src/App';

vi.mock('@uiw/react-codemirror', () => ({
  default: ({
    value,
    onChange,
  }: {
    value: string;
    onChange?: (val: string) => void;
  }) => (
    <textarea
      data-testid="mock-codemirror"
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
    />
  ),
}));

const emptySuiteProgress: SuiteProgress = {
  completedLessonIds: [],
  completedDesignIds: [],
  completedFrontendIds: [],
  designScratchpads: {},
  quizBestScores: {},
};

describe('7-Product Suite Components', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.scrollTo = vi.fn();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('validates all 6 specialized tracks have lessons, glossary, and quizzes', () => {
    expect(SPECIALIZED_TRACKS).toHaveLength(6);
    for (const track of SPECIALIZED_TRACKS) {
      expect(track.lessons.length).toBeGreaterThanOrEqual(5);
      expect(track.glossary.length).toBeGreaterThanOrEqual(10);
      expect(track.quiz.length).toBeGreaterThanOrEqual(8);
    }
    expect(TRACK_BY_ID.systems.designQuestions.length).toBe(6);
    expect(TRACK_BY_ID.frontend.frontendChallenges?.length).toBe(6);
    expect(BEHAVIORAL_TOPICS.length).toBe(6);
  });

  it('renders ArchitectureDiagramView, inspects nodes, navigates edges, supports keyboard and deselect', () => {
    const customDiagram: ArchitectureDiagram = {
      title: 'Bidirectional Edge & Truncation Architecture',
      nodes: [
        { id: 'client', label: 'Web & Mobile Client Application', sublabel: 'React / iOS / Android SDKs', kind: 'client', x: 30, y: 120 },
        { id: 'gw', label: 'API Gateway', sublabel: 'TLS + Rate Limit', kind: 'gateway', x: 240, y: 120 },
        { id: 'svc', label: 'Order Service', kind: 'service', x: 460, y: 80 },
        { id: 'db', label: 'Primary DB', sublabel: 'PostgreSQL', kind: 'database', x: 460, y: 220 },
        { id: 'dup', label: 'Co-located Node', kind: 'cache', x: 460, y: 220 },
      ],
      edges: [
        { from: 'client', to: 'gw', label: 'HTTPS / JSON over HTTP2 Long Label' },
        { from: 'gw', to: 'client', label: 'SSE Push' },
        { from: 'gw', to: 'svc', label: 'gRPC' },
        { from: 'svc', to: 'db', label: 'SQL Read/Write' },
        { from: 'db', to: 'dup', label: 'Same Coord' },
        { from: 'missing', to: 'db', label: 'Ignored' },
      ],
    };

    const { rerender } = render(<ArchitectureDiagramView diagram={customDiagram} />);

    expect(screen.getByText(customDiagram.title)).toBeInTheDocument();
    expect(screen.getByLabelText('Node types legend')).toBeInTheDocument();
    expect(screen.getByText(/Click any component node/i)).toBeInTheDocument();

    // Click API Gateway node
    const gwNode = screen.getByRole('button', { name: /API Gateway \(Gateway\)/i });
    fireEvent.click(gwNode);
    expect(gwNode).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Inbound (1)')).toBeInTheDocument();
    expect(screen.getByText('Outbound (2)')).toBeInTheDocument();

    // Navigate via outbound edge button to Order Service
    fireEvent.click(screen.getByRole('button', { name: 'Order Service' }));
    expect(screen.getByRole('button', { name: /Order Service \(Service\)/i })).toHaveAttribute('aria-pressed', 'true');

    // Navigate via inbound edge button back to API Gateway
    fireEvent.click(screen.getByRole('button', { name: 'API Gateway' }));
    expect(gwNode).toHaveAttribute('aria-pressed', 'true');

    // Clear selection via Clear button
    fireEvent.click(screen.getByRole('button', { name: 'Clear selected node' }));
    expect(screen.getByText(/Click any component node/i)).toBeInTheDocument();

    // Select via keyboard Enter & toggle off via Space
    fireEvent.keyDown(gwNode, { key: 'Enter' });
    expect(gwNode).toHaveAttribute('aria-pressed', 'true');
    fireEvent.keyDown(gwNode, { key: ' ' });
    expect(gwNode).toHaveAttribute('aria-pressed', 'false');

    // Select node then click SVG background to deselect
    fireEvent.click(gwNode);
    expect(gwNode).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('img', { name: customDiagram.title }));
    expect(gwNode).toHaveAttribute('aria-pressed', 'false');

    // Rerender with another diagram resets selection
    const designDiagram = TRACK_BY_ID.systems.designQuestions[0].architectureDiagram;
    rerender(<ArchitectureDiagramView diagram={designDiagram} />);
    expect(screen.getByText(designDiagram.title)).toBeInTheDocument();
  });

  it('operates LessonPlayer chapters, timer auto-advance, scrubber, speed, narration, transcript, diagram, copy, and custom video', async () => {
    vi.useFakeTimers();
    const speak = vi.fn();
    const cancel = vi.fn();
    vi.stubGlobal('speechSynthesis', { speak, cancel });
    vi.stubGlobal(
      'SpeechSynthesisUtterance',
      class {
        text: string;
        rate = 1;
        constructor(t: string) {
          this.text = t;
        }
      },
    );
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const testChapters: PlayerChapter[] = [
      {
        id: 'ch-1',
        title: 'Chapter One Intro',
        durationSec: 4,
        summary: 'First chapter summary',
        keyPoints: ['Point A', 'Point B'],
        codeSnippet: { language: 'typescript', code: 'const x = 42;' },
        transcript: 'Transcript for chapter one.',
      },
      {
        id: 'ch-2',
        title: 'Chapter Two Deep Dive',
        durationSec: 3,
        summary: 'Second chapter summary',
        keyPoints: ['Point C'],
        transcript: 'Transcript for chapter two.',
      },
    ];
    const diagram = TRACK_BY_ID.systems.designQuestions[0].architectureDiagram;

    render(
      <LessonPlayer
        playerKey="test-lesson-full"
        title="Full Walkthrough Lesson"
        chapters={testChapters}
        diagram={diagram}
      />,
    );

    // Enable voice narration before playing
    const voiceBtn = screen.getByRole('button', { name: /Voice Narration/i });
    fireEvent.click(voiceBtn);
    expect(voiceBtn).toHaveAttribute('aria-pressed', 'true');

    // Change playback speed to 2x
    const speedSelect = screen.getByLabelText('Playback speed');
    fireEvent.change(speedSelect, { target: { value: '2' } });
    expect((speedSelect as HTMLSelectElement).value).toBe('2');

    // Play and advance through chapter 1 into chapter 2
    fireEvent.click(screen.getByRole('button', { name: /Play walkthrough/i }));
    expect(speak).toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(2200);
    });
    // Should have auto-advanced to Chapter 2 of 2
    expect(screen.getByText('Chapter 2 of 2')).toBeInTheDocument();

    // Advance through end of Chapter 2 -> stops playing
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByRole('button', { name: /Play walkthrough/i })).toBeInTheDocument();

    // Clicking Play at end of last chapter restarts from Chapter 1
    fireEvent.click(screen.getByRole('button', { name: /Play walkthrough/i }));
    expect(screen.getByText('Chapter 1 of 2')).toBeInTheDocument();

    // Pause
    fireEvent.click(screen.getByRole('button', { name: /Pause walkthrough/i }));
    expect(screen.getByRole('button', { name: /Play walkthrough/i })).toBeInTheDocument();

    // Scrubber click & keyboard arrows
    const slider = screen.getByRole('slider', { name: 'Chapter progress' });
    vi.spyOn(slider, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      width: 100,
      top: 0,
      bottom: 10,
      right: 100,
      height: 10,
      x: 0,
      y: 0,
      toJSON: () => {},
    });
    fireEvent.click(slider, { clientX: 90 });
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    fireEvent.keyDown(slider, { key: 'ArrowLeft' });

    // Prev chapter when elapsedSec > 3 resets to 0; Prev on ch 0 stays at 0
    fireEvent.click(slider, { clientX: 95 });
    fireEvent.click(screen.getByRole('button', { name: 'Previous chapter' }));
    fireEvent.click(screen.getByRole('button', { name: 'Previous chapter' }));

    // Next chapter and back to chapter 1 via Prev
    fireEvent.click(screen.getByRole('button', { name: 'Next chapter' }));
    expect(screen.getByText('Chapter 2 of 2')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Previous chapter' }));
    expect(screen.getByText('Chapter 1 of 2')).toBeInTheDocument();

    // Copy code snippet
    fireEvent.click(screen.getByRole('button', { name: /Copy/i }));
    await act(async () => {
      await Promise.resolve();
    });
    expect(writeText).toHaveBeenCalledWith('const x = 42;');
    expect(screen.getByText('Copied')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1900);
    });
    expect(screen.getByText('Copy')).toBeInTheDocument();

    // Toggle Transcript
    const transcriptBtn = screen.getByRole('button', { name: /Transcript/i });
    fireEvent.click(transcriptBtn);
    expect(screen.getByText('Transcript for chapter one.')).toBeInTheDocument();
    fireEvent.click(transcriptBtn);
    expect(screen.queryByText('Transcript for chapter one.')).not.toBeInTheDocument();

    // Toggle Architecture Diagram
    fireEvent.click(screen.getByRole('button', { name: /View Architecture Diagram/i }));
    expect(screen.getByText(diagram.title)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Hide Architecture Diagram/i }));
    expect(screen.queryByText(diagram.title)).not.toBeInTheDocument();

    // Click chapter 2 pill directly
    fireEvent.click(screen.getByRole('button', { name: /Chapter Two Deep Dive/i }));
    expect(screen.getByText('Chapter 2 of 2')).toBeInTheDocument();

    // Switch to Custom Video tab
    fireEvent.click(screen.getByRole('tab', { name: /Custom Video/i }));
    const urlInput = screen.getByLabelText(/Custom Video URL/i);
    const saveBtn = screen.getByRole('button', { name: 'Save' });

    // Empty URL validation error
    fireEvent.click(saveBtn);
    expect(screen.getByRole('alert')).toHaveTextContent(/Enter a YouTube, Vimeo, or direct MP4 URL/i);

    // Invalid protocol URL validation error
    fireEvent.change(urlInput, { target: { value: 'ftp://example.com/video.mp4' } });
    fireEvent.click(saveBtn);
    expect(screen.getByRole('alert')).toHaveTextContent(/valid http:\/\/ or https:\/\//i);

    // Malformed URL validation error
    fireEvent.change(urlInput, { target: { value: 'not a valid url' } });
    fireEvent.submit(urlInput.closest('form')!);
    expect(screen.getByRole('alert')).toHaveTextContent(/valid http:\/\/ or https:\/\//i);

    // YouTube watch URL
    fireEvent.change(urlInput, { target: { value: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' } });
    fireEvent.click(saveBtn);
    expect(screen.getByText('Source: YouTube')).toBeInTheDocument();
    expect(screen.getByTitle('Full Walkthrough Lesson video')).toHaveAttribute(
      'src',
      'https://www.youtube.com/embed/dQw4w9WgXcQ',
    );

    // YouTube short link (youtu.be)
    fireEvent.change(urlInput, { target: { value: 'https://youtu.be/abcDEF12345' } });
    fireEvent.click(saveBtn);
    expect(screen.getByTitle('Full Walkthrough Lesson video')).toHaveAttribute(
      'src',
      'https://www.youtube.com/embed/abcDEF12345',
    );

    // YouTube embed & shorts
    fireEvent.change(urlInput, { target: { value: 'https://www.youtube.com/embed/emb123456' } });
    fireEvent.click(saveBtn);
    expect(screen.getByTitle('Full Walkthrough Lesson video')).toHaveAttribute(
      'src',
      'https://www.youtube.com/embed/emb123456',
    );
    fireEvent.change(urlInput, { target: { value: 'https://www.youtube.com/shorts/sht123456' } });
    fireEvent.click(saveBtn);
    expect(screen.getByTitle('Full Walkthrough Lesson video')).toHaveAttribute(
      'src',
      'https://www.youtube.com/embed/sht123456',
    );

    // Vimeo URL
    fireEvent.change(urlInput, { target: { value: 'https://vimeo.com/123456789' } });
    fireEvent.click(saveBtn);
    expect(screen.getByText('Source: Vimeo')).toBeInTheDocument();
    expect(screen.getByTitle('Full Walkthrough Lesson video')).toHaveAttribute(
      'src',
      'https://player.vimeo.com/video/123456789',
    );

    // Direct MP4 URL
    fireEvent.change(urlInput, { target: { value: 'https://example.com/walkthrough.mp4' } });
    fireEvent.click(saveBtn);
    expect(screen.getByText('Source: Direct Video')).toBeInTheDocument();

    // Remove saved video
    fireEvent.click(screen.getByRole('button', { name: /Remove/i }));
    expect(screen.getByText(/No custom video linked/i)).toBeInTheDocument();

    // Switch back to Interactive Walkthrough tab
    fireEvent.click(screen.getByRole('tab', { name: /Interactive Walkthrough/i }));
    expect(screen.getByText('Chapter 2 of 2')).toBeInTheDocument();
  });

  it('renders LessonPlayer empty chapters fallback gracefully', () => {
    render(<LessonPlayer playerKey="empty-lesson" title="Empty Lesson" chapters={[]} />);
    expect(screen.getByText(/No walkthrough chapters are available/i)).toBeInTheDocument();
  });

  it('renders SystemDesignWorkspace with Q&A expand/collapse, tabs, scratchpad template/clear, complete, and back', () => {
    const cs = TRACK_BY_ID.systems.designQuestions[0];
    const onToggle = vi.fn();
    const onScratch = vi.fn();
    const onBack = vi.fn();

    const { rerender } = render(
      <SystemDesignWorkspace
        caseStudy={cs}
        completed={false}
        scratchpad=""
        onToggleComplete={onToggle}
        onChangeScratchpad={onScratch}
        onBack={onBack}
      />,
    );

    expect(screen.getByText(cs.title)).toBeInTheDocument();
    // Question 0 is open by default; clicking closes it
    expect(screen.getByText(cs.clarifyingQuestions[0].answer)).toBeInTheDocument();
    fireEvent.click(screen.getByText(cs.clarifyingQuestions[0].question));
    expect(screen.queryByText(cs.clarifyingQuestions[0].answer)).not.toBeInTheDocument();

    // Expand All & Collapse All
    fireEvent.click(screen.getByRole('button', { name: 'Expand All' }));
    expect(screen.getByText(cs.clarifyingQuestions[0].answer)).toBeInTheDocument();
    expect(screen.getByText(cs.clarifyingQuestions[1].answer)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Collapse All' }));
    expect(screen.queryByText(cs.clarifyingQuestions[0].answer)).not.toBeInTheDocument();

    // Open individual Q&A
    fireEvent.click(screen.getByText(cs.clarifyingQuestions[1].question));
    expect(screen.getByText(cs.clarifyingQuestions[1].answer)).toBeInTheDocument();

    // Switch right pane tabs (role="tab")
    fireEvent.click(screen.getByRole('tab', { name: /Interactive Walkthrough/i }));
    expect(screen.getByRole('button', { name: /Play walkthrough/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Design Scratchpad/i }));
    // Insert template on empty scratchpad
    fireEvent.click(screen.getByRole('button', { name: 'Insert Outline' }));
    expect(onScratch).toHaveBeenCalledWith(cs.id, expect.stringContaining('1. Functional Requirements'));

    // Rerender with non-empty scratchpad and completed=true
    rerender(
      <SystemDesignWorkspace
        caseStudy={{
          ...cs,
          difficulty: 'Very Hard',
          apiEndpoints: [
            'GET /api/v1/items',
            'POST /api/v1/items',
            'PUT /api/v1/items/:id',
            'DELETE /api/v1/items/:id',
            'WS /stream',
            'Plain description without method',
          ],
        }}
        completed={true}
        scratchpad="Initial notes"
        onToggleComplete={onToggle}
        onChangeScratchpad={onScratch}
        onBack={onBack}
      />,
    );

    // Insert Outline appends to existing scratchpad
    fireEvent.click(screen.getByRole('button', { name: 'Insert Outline' }));
    expect(onScratch).toHaveBeenCalledWith(cs.id, expect.stringContaining('Initial notes'));

    // Edit scratchpad directly
    const scratch = screen.getByLabelText('Design Scratchpad');
    fireEvent.change(scratch, { target: { value: 'Updated notes' } });
    expect(onScratch).toHaveBeenCalledWith(cs.id, 'Updated notes');

    // Clear scratchpad
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onScratch).toHaveBeenCalledWith(cs.id, '');

    // Switch back to Architecture Diagram tab
    fireEvent.click(screen.getByRole('tab', { name: /Architecture Diagram/i }));
    expect(screen.getByText(cs.architectureDiagram.title)).toBeInTheDocument();

    // Toggle Complete & Back
    fireEvent.click(screen.getByRole('button', { name: /Completed/i }));
    expect(onToggle).toHaveBeenCalledWith(cs.id);
    fireEvent.click(screen.getByRole('button', { name: /Back/i }));
    expect(onBack).toHaveBeenCalled();
  });

  it('renders FrontendSandboxView with HTML/CSS/JS tabs, editing, Tab key, Reset, Load Solution, Reload, Walkthrough, Complete, and Back', () => {
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0);
      return 1;
    });
    const ch = TRACK_BY_ID.frontend.frontendChallenges![0];
    const onToggle = vi.fn();
    const onBack = vi.fn();

    const { rerender } = render(
      <FrontendSandboxView
        challenge={ch}
        completed={false}
        onToggleComplete={onToggle}
        onBack={onBack}
      />,
    );

    expect(screen.getByText(ch.title)).toBeInTheDocument();
    expect(screen.getByTitle('Live Preview')).toBeInTheDocument();

    // Edit HTML & press Tab key
    const htmlEditor = screen.getByLabelText('HTML code editor') as HTMLTextAreaElement;
    fireEvent.change(htmlEditor, { target: { value: '<div>Hello</div>' } });
    expect(htmlEditor.value).toBe('<div>Hello</div>');
    htmlEditor.selectionStart = 0;
    htmlEditor.selectionEnd = 0;
    fireEvent.keyDown(htmlEditor, { key: 'Tab' });
    expect(htmlEditor.value).toBe('  <div>Hello</div>');

    // Switch to CSS tab and edit
    fireEvent.click(screen.getByRole('tab', { name: /^CSS$/i }));
    const cssEditor = screen.getByLabelText('CSS code editor') as HTMLTextAreaElement;
    fireEvent.change(cssEditor, { target: { value: 'body { color: navy; }' } });
    expect(cssEditor.value).toBe('body { color: navy; }');

    // Switch to JavaScript tab and edit
    fireEvent.click(screen.getByRole('tab', { name: /^JavaScript$/i }));
    const jsEditor = screen.getByLabelText('JS code editor') as HTMLTextAreaElement;
    fireEvent.change(jsEditor, { target: { value: 'console.log("hi");' } });
    expect(jsEditor.value).toBe('console.log("hi");');

    // Load Solution & Reset & Reload Preview
    fireEvent.click(screen.getByRole('button', { name: /Load Solution/i }));
    expect((screen.getByLabelText('JS code editor') as HTMLTextAreaElement).value).toBe(ch.solutionJs);

    fireEvent.click(screen.getByRole('button', { name: /Reset/i }));
    expect((screen.getByLabelText('JS code editor') as HTMLTextAreaElement).value).toBe(ch.starterJs);

    fireEvent.click(screen.getByRole('button', { name: /Reload/i }));

    // Switch back to HTML tab
    fireEvent.click(screen.getByRole('tab', { name: /^HTML$/i }));
    expect(screen.getByLabelText('HTML code editor')).toBeInTheDocument();

    // Walkthrough tab & back to Prompt tab
    fireEvent.click(screen.getByRole('tab', { name: /Interactive Walkthrough/i }));
    expect(screen.getByRole('button', { name: /Play walkthrough/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Prompt & Requirements/i }));
    expect(screen.getByText('Problem Statement')).toBeInTheDocument();

    // Complete & Back
    fireEvent.click(screen.getByRole('button', { name: /Mark Completed/i }));
    expect(onToggle).toHaveBeenCalledWith(ch.id);

    rerender(
      <FrontendSandboxView
        challenge={{ ...ch, difficulty: 'Hard' }}
        completed={true}
        onToggleComplete={onToggle}
        onBack={onBack}
      />,
    );
    expect(screen.getByRole('button', { name: /Completed/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Back/i }));
    expect(onBack).toHaveBeenCalled();
  });

  it('navigates TrackHubView across Lessons, Design Questions, Glossary, and Timed Quiz', () => {
    vi.useFakeTimers();
    const onToggleLesson = vi.fn();
    const onToggleDesign = vi.fn();
    const onRecordQuiz = vi.fn();
    const track = TRACK_BY_ID.systems;

    render(
      <TrackHubView
        track={track}
        suiteProgress={{
          ...emptySuiteProgress,
          completedLessonIds: [track.lessons[0].id],
          completedDesignIds: [track.designQuestions[0].id],
          quizBestScores: { systems: 85 },
        }}
        onToggleLesson={onToggleLesson}
        onToggleDesign={onToggleDesign}
        onToggleFrontend={vi.fn()}
        onChangeDesignScratchpad={vi.fn()}
        onRecordQuizScore={onRecordQuiz}
      />,
    );

    expect(screen.getByText('Best Quiz: 85%')).toBeInTheDocument();

    // Toggle lesson complete, navigate Next & Previous, click sidebar lesson
    fireEvent.click(screen.getByRole('button', { name: /^Completed$/i }));
    expect(onToggleLesson).toHaveBeenCalledWith(track.lessons[0].id);

    fireEvent.click(screen.getByRole('button', { name: /Next:/i }));
    expect(screen.getByText(`Lesson 2 of ${track.lessons.length}`)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Previous:/i }));
    expect(screen.getByText(`Lesson 1 of ${track.lessons.length}`)).toBeInTheDocument();

    // Click lesson 3 in sidebar
    fireEvent.click(screen.getByRole('button', { name: new RegExp(track.lessons[2].title, 'i') }));
    expect(screen.getByText(`Lesson 3 of ${track.lessons.length}`)).toBeInTheDocument();

    // Design Questions tab -> open first case study -> back
    fireEvent.click(screen.getByRole('tab', { name: /Design Questions/i }));
    fireEvent.click(screen.getByText(track.designQuestions[0].title));
    expect(screen.getByText(/Clarifying Questions/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Back/i }));
    expect(screen.getByText(track.designQuestions[1].title)).toBeInTheDocument();

    // Glossary tab -> search, filter by category, no-match & reset
    fireEvent.click(screen.getByRole('tab', { name: /Glossary/i }));
    const glossarySearch = screen.getByLabelText('Search glossary terms');
    fireEvent.change(glossarySearch, { target: { value: track.glossary[0].term } });
    expect(screen.getAllByText(track.glossary[0].term).length).toBeGreaterThan(0);

    // Category filter
    fireEvent.change(glossarySearch, { target: { value: '' } });
    const firstCat = track.glossary[0].category;
    fireEvent.click(screen.getByRole('button', { name: firstCat }));
    expect(screen.getAllByText(track.glossary[0].term).length).toBeGreaterThan(0);

    // No match -> Reset search and filters
    fireEvent.change(glossarySearch, { target: { value: 'zzzz_no_match_term_999' } });
    expect(screen.getByText(/No glossary terms match your filter/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Reset search and filters/i }));
    expect(screen.getByText(`Showing ${track.glossary.length} of ${track.glossary.length} terms`)).toBeInTheDocument();

    // Timed Quiz tab -> start, timer tick, answer Q1 right & Q2 wrong, leave Q3 blank, submit, review, retake
    fireEvent.click(screen.getByRole('tab', { name: /Timed Quiz/i }));
    fireEvent.click(screen.getByRole('button', { name: /Start Quiz/i }));

    // Advance timer 2 seconds
    act(() => {
      vi.advanceTimersByTime(2000);
    });

    // Q1: correct answer
    const q1 = track.quiz[0];
    fireEvent.click(screen.getByText(q1.options[q1.correctIndex]));
    // Q2: wrong answer
    const q2 = track.quiz[1];
    const wrongIdx = (q2.correctIndex + 1) % q2.options.length;
    fireEvent.click(screen.getByText(q2.options[wrongIdx]));

    // Submit Quiz
    fireEvent.click(screen.getAllByRole('button', { name: /Submit Quiz/i })[0]);
    expect(onRecordQuiz).toHaveBeenCalledWith('systems', expect.any(Number));
    expect(screen.getByText(q1.explanation)).toBeInTheDocument();
    expect(screen.getAllByText(/No option selected before submission/i).length).toBeGreaterThan(0);

    // Retake Quiz & let timer expire to auto-submit
    fireEvent.click(screen.getByRole('button', { name: /Retake Quiz/i }));
    const totalQuizSec = Math.max(60, track.quiz.length * 60);
    act(() => {
      vi.advanceTimersByTime((totalQuizSec + 2) * 1000);
    });
    expect(screen.getByRole('button', { name: /Retake Quiz/i })).toBeInTheDocument();
  });

  it('opens and exits Frontend Sandbox from Frontend TrackHubView', () => {
    const track = TRACK_BY_ID.frontend;
    const onToggleFrontend = vi.fn();

    render(
      <TrackHubView
        track={track}
        suiteProgress={{
          ...emptySuiteProgress,
          completedFrontendIds: [track.frontendChallenges![0].id],
        }}
        onToggleLesson={vi.fn()}
        onToggleDesign={vi.fn()}
        onToggleFrontend={onToggleFrontend}
        onChangeDesignScratchpad={vi.fn()}
        onRecordQuizScore={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('tab', { name: /Frontend Sandbox/i }));
    fireEvent.click(screen.getByText(track.frontendChallenges![0].title));
    expect(screen.getByTitle('Live Preview')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Back/i }));
    expect(screen.getByText(track.frontendChallenges![1].title)).toBeInTheDocument();
  });

  it('renders CertificatesView for Certificates & Progress and Behavioral Interview Prep', () => {
    window.print = vi.fn();
    const onOpenTrack = vi.fn();

    render(
      <CertificatesView
        trackSummaries={[
          { id: 'algorithms', name: 'Algorithms & Data Structures', completedItems: 10, totalItems: 20 },
          { id: 'systems', name: 'Systems Design', completedItems: 16, totalItems: 16, quizBestScore: 90 },
          { id: 'frontend', name: 'Frontend Engineering', completedItems: 0, totalItems: 12 },
        ]}
        behavioralTopics={BEHAVIORAL_TOPICS}
        onOpenTrack={onOpenTrack}
      />,
    );

    // Update candidate name
    const nameInput = screen.getByLabelText(/Candidate Name/i);
    fireEvent.change(nameInput, { target: { value: 'Alex Morgan' } });
    expect(screen.getByText('Alex Morgan')).toBeInTheDocument();

    // Preview second (completed) certificate & print
    const previewBtns = screen.getAllByRole('button', { name: /Preview Certificate/i });
    fireEvent.click(previewBtns[1]);
    expect(screen.getByText('Verified Complete')).toBeInTheDocument();
    expect(screen.getByText(/Highest Quiz Score: 90%/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Print \/ Save PDF/i }));
    expect(window.print).toHaveBeenCalled();

    // Continue track
    fireEvent.click(screen.getAllByRole('button', { name: /Continue Track/i })[0]);
    expect(onOpenTrack).toHaveBeenCalledWith('algorithms');

    // Switch to Behavioral Interview Prep (role="tab")
    fireEvent.click(screen.getByRole('tab', { name: /Behavioral Interview Prep/i }));
    expect(screen.getAllByText(BEHAVIORAL_TOPICS[0].title).length).toBeGreaterThan(0);

    // Select second topic
    fireEvent.click(screen.getByRole('button', { name: new RegExp(BEHAVIORAL_TOPICS[1].title, 'i') }));
    expect(screen.getByText(BEHAVIORAL_TOPICS[1].summary)).toBeInTheDocument();

    // Edit STAR scratchpad & clear it
    const starNotes = screen.getByLabelText(/Personal STAR Story Scratchpad/i);
    fireEvent.change(starNotes, { target: { value: 'Situation: Migrated critical service with zero downtime.' } });
    expect(screen.getByText('Notes')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Clear/i }));
    expect((starNotes as HTMLTextAreaElement).value).toBe('');

    // Switch back to Certificates & Progress tab
    fireEvent.click(screen.getByRole('tab', { name: /Certificates & Progress/i }));
    expect(screen.getByText(/Engineering Tracks \(3\)/i)).toBeInTheDocument();
  });

  it('switches products across App via Navbar Products dropdown and persists suite progress', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('static')));
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Question Library')).toBeInTheDocument();
    });

    // Open Products dropdown and close with Escape
    const productsBtn = screen.getByRole('button', { name: /Products/i });
    fireEvent.click(productsBtn);
    expect(screen.getByRole('menu', { name: 'AlgoForge product tracks' })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();

    // Open Products dropdown and switch to Systems Design
    fireEvent.click(productsBtn);
    fireEvent.click(screen.getByRole('menuitem', { name: /Systems Design/i }));
    expect(screen.getByText(TRACK_BY_ID.systems.tagline)).toBeInTheDocument();

    // Toggle lesson complete in App
    fireEvent.click(screen.getByRole('button', { name: /Mark Completed/i }));
    expect(screen.getByRole('button', { name: /^Completed$/i })).toBeInTheDocument();

    // Open Design Question, edit scratchpad, and toggle design complete
    fireEvent.click(screen.getByRole('tab', { name: /Design Questions/i }));
    fireEvent.click(screen.getByText(TRACK_BY_ID.systems.designQuestions[0].title));
    fireEvent.click(screen.getByRole('tab', { name: /Design Scratchpad/i }));
    fireEvent.change(screen.getByLabelText('Design Scratchpad'), {
      target: { value: 'Sharded Postgres + Redis' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Mark Completed/i }));

    // Take & submit quiz in App to record quiz score
    fireEvent.click(screen.getByRole('tab', { name: /Timed Quiz/i }));
    fireEvent.click(screen.getByRole('button', { name: /Start Quiz/i }));
    const firstQ = TRACK_BY_ID.systems.quiz[0];
    fireEvent.click(screen.getByText(firstQ.options[firstQ.correctIndex]));
    fireEvent.click(screen.getAllByRole('button', { name: /Submit Quiz/i })[0]);
    expect(screen.getByRole('button', { name: /Retake Quiz/i })).toBeInTheDocument();

    // Switch to Frontend via Products dropdown and mark a frontend challenge completed
    fireEvent.click(screen.getByRole('button', { name: /Products/i }));
    fireEvent.click(screen.getByRole('menuitem', { name: /Frontend/i }));
    fireEvent.click(screen.getByRole('tab', { name: /Frontend Sandbox/i }));
    fireEvent.click(screen.getByText(TRACK_BY_ID.frontend.frontendChallenges![0].title));
    fireEvent.click(screen.getByRole('button', { name: /Mark Completed/i }));

    // Switch to Certificates via Navbar
    fireEvent.click(screen.getByRole('button', { name: /^Certificates$/i }));
    expect(screen.getByRole('tab', { name: /Behavioral Interview Prep/i })).toBeInTheDocument();

    // Switch to Studio via Navbar
    fireEvent.click(screen.getByRole('button', { name: /^Studio$/i }));
    expect(screen.getByRole('button', { name: /New Question/i })).toBeInTheDocument();

    // Switch back to Algorithms via Navbar Algorithms button
    fireEvent.click(screen.getByRole('button', { name: /^Algorithms$/i }));
    expect(screen.getByText('Question Library')).toBeInTheDocument();
  });
});
