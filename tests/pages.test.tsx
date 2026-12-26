import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Navbar } from '../src/components/pages/Navbar';
import { QuestionsLibrary } from '../src/components/pages/QuestionsLibrary';
import { CrashCourseView } from '../src/components/pages/CrashCourseView';
import {
  AssessmentBanner,
  AssessmentsView,
} from '../src/components/pages/AssessmentsView';
import { QuestionStudio } from '../src/components/pages/QuestionStudio';
import { BUILTIN_QUESTIONS } from '../src/data/questions';
import { CRASH_COURSE_LESSONS } from '../src/data/crashCourse';
import { CURATED_ASSESSMENTS } from '../src/data/assessments';
import type {
  Assessment,
  CrashCourseLesson,
  Question,
  RunCodeResponse,
  UserState,
} from '../src/shared/types';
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

function makeCustomQuestion(overrides: Partial<Question> = {}): Question {
  const base = BUILTIN_QUESTIONS[0];
  return {
    ...base,
    id: 'custom-two-sum',
    slug: 'custom-two-sum',
    title: 'Custom Two Sum',
    difficulty: 'Very Hard',
    category: 'Arrays',
    isCustom: true,
    ...overrides,
  };
}

function makeMockFetch(options?: {
  questions?: Question[];
  userState?: UserState;
  runResponse?: RunCodeResponse;
}) {
  const questionsStore = [...(options?.questions ?? BUILTIN_QUESTIONS.slice(0, 4))];
  const stateStore: UserState = options?.userState ?? {
    progress: {},
    preferredLanguage: 'javascript',
    assessmentAttempts: [],
    editorFontSize: 14,
    layoutMode: 'quad',
  };

  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = (init?.method ?? 'GET').toUpperCase();

    if (url === '/api/questions' && method === 'GET') {
      return new Response(JSON.stringify(questionsStore), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (url === '/api/questions' && method === 'POST') {
      const body = JSON.parse(String(init?.body ?? '{}')) as Question;
      const saved = { ...body, isCustom: true };
      const idx = questionsStore.findIndex((q) => q.id === saved.id);
      if (idx >= 0) questionsStore[idx] = saved;
      else questionsStore.push(saved);
      return new Response(JSON.stringify(saved), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (url.startsWith('/api/questions/') && method === 'PUT') {
      const body = JSON.parse(String(init?.body ?? '{}')) as Question;
      const idx = questionsStore.findIndex((q) => q.id === body.id);
      if (idx >= 0) questionsStore[idx] = body;
      else questionsStore.push(body);
      return new Response(JSON.stringify(body), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (url.startsWith('/api/questions/') && method === 'DELETE') {
      const id = decodeURIComponent(url.replace('/api/questions/', ''));
      const idx = questionsStore.findIndex((q) => q.id === id);
      if (idx >= 0) questionsStore.splice(idx, 1);
      return new Response(null, { status: 204 });
    }

    if (url === '/api/state' && method === 'GET') {
      return new Response(JSON.stringify(stateStore), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (url === '/api/state' && method === 'PUT') {
      return new Response(String(init?.body ?? JSON.stringify(stateStore)), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (url === '/api/run' && method === 'POST') {
      const resp: RunCodeResponse = options?.runResponse ?? {
        passedAll: true,
        passedCount: 2,
        totalCount: 2,
        totalDurationMs: 12,
        results: [
          {
            testId: 'tc-1',
            name: 'Sample Case 1',
            passed: true,
            input: { array: [1, 2], targetSum: 3 },
            expected: [1, 2],
            actual: [1, 2],
            logs: [],
            durationMs: 6,
          },
          {
            testId: 'tc-2',
            name: 'Sample Case 2',
            passed: true,
            input: { array: [3, 4], targetSum: 7 },
            expected: [3, 4],
            actual: [3, 4],
            logs: [],
            durationMs: 6,
          },
        ],
      };
      return new Response(JSON.stringify(resp), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response('Not found', { status: 404 });
  });
}

describe('Pages UI Components', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
    window.scrollTo = vi.fn();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  describe('Navbar', () => {
    it('handles brand logo click, all navigation tabs, random pick, and zero totalCount', () => {
      const onNavigate = vi.fn();
      const onPickRandom = vi.fn();
      const { rerender } = render(
        <Navbar
          activeTab="studio"
          onNavigate={onNavigate}
          solvedCount={4}
          totalCount={20}
          onPickRandom={onPickRandom}
        />,
      );

      expect(screen.getByText('AlgoForge')).toBeInTheDocument();
      // Clicking the brand logo navigates back to Questions
      fireEvent.click(screen.getByText('AlgoForge'));
      expect(onNavigate).toHaveBeenCalledWith('questions');

      fireEvent.click(screen.getByText('Questions'));
      expect(onNavigate).toHaveBeenCalledWith('questions');
      fireEvent.click(screen.getByText('Crash Course'));
      expect(onNavigate).toHaveBeenCalledWith('crash-course');
      fireEvent.click(screen.getByText('Assessments'));
      expect(onNavigate).toHaveBeenCalledWith('assessments');
      fireEvent.click(screen.getByText('Studio'));
      expect(onNavigate).toHaveBeenCalledWith('studio');
      fireEvent.click(screen.getByText('Random'));
      expect(onPickRandom).toHaveBeenCalledTimes(1);

      // Zero totalCount edge case (0%)
      rerender(
        <Navbar
          activeTab="questions"
          onNavigate={onNavigate}
          solvedCount={0}
          totalCount={0}
          onPickRandom={onPickRandom}
        />,
      );
      expect(screen.getByTitle('0% of all questions solved')).toBeInTheDocument();
    });
  });

  describe('QuestionsLibrary', () => {
    it('filters by status, difficulty, search (including X clear button), groups, and handles custom questions', () => {
      const onSelect = vi.fn();
      const onRandom = vi.fn();
      const onStudio = vi.fn();
      const customQ = makeCustomQuestion();
      const questions = [...BUILTIN_QUESTIONS, customQ];
      const progress = {
        [BUILTIN_QUESTIONS[0].id]: {
          status: 'completed' as const,
          savedCode: {},
          scratchpad: '',
          lastLanguage: 'javascript' as const,
          attempts: 1,
        },
        [BUILTIN_QUESTIONS[1].id]: {
          status: 'in_progress' as const,
          savedCode: {},
          scratchpad: '',
          lastLanguage: 'javascript' as const,
          attempts: 1,
        },
      };

      render(
        <QuestionsLibrary
          questions={questions}
          progress={progress}
          onSelectQuestion={onSelect}
          onPickRandom={onRandom}
          onOpenStudio={onStudio}
        />,
      );

      expect(screen.getByText('Question Library')).toBeInTheDocument();
      expect(screen.getByText('Custom')).toBeInTheDocument();

      // Group by Difficulty and verify category pills appear
      fireEvent.click(screen.getByRole('button', { name: /Difficulty/i }));
      // Group back by Category
      fireEvent.click(screen.getByRole('button', { name: /Category/i }));

      // Status filters: Solved, In Progress, Unsolved, All
      fireEvent.click(screen.getByRole('button', { name: 'Solved' }));
      expect(screen.getByText(BUILTIN_QUESTIONS[0].title)).toBeInTheDocument();
      expect(screen.queryByText(BUILTIN_QUESTIONS[1].title)).not.toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'In Progress' }));
      expect(screen.getByText(BUILTIN_QUESTIONS[1].title)).toBeInTheDocument();
      expect(screen.queryByText(BUILTIN_QUESTIONS[0].title)).not.toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'Unsolved' }));
      expect(screen.queryByText(BUILTIN_QUESTIONS[0].title)).not.toBeInTheDocument();
      expect(screen.getByText(customQ.title)).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'All' }));

      // Search + clear with X button
      const searchInput = screen.getByPlaceholderText(/Filter by title/i);
      fireEvent.change(searchInput, { target: { value: customQ.title } });
      expect(screen.getByText(customQ.title)).toBeInTheDocument();
      expect(screen.queryByText(BUILTIN_QUESTIONS[0].title)).not.toBeInTheDocument();

      const clearBtn = screen.getByRole('button', { name: 'Clear search' });
      fireEvent.click(clearBtn);
      expect((searchInput as HTMLInputElement).value).toBe('');
      expect(screen.getByText(BUILTIN_QUESTIONS[0].title)).toBeInTheDocument();

      // Non-matching search -> Reset Filters
      fireEvent.change(searchInput, { target: { value: 'zzzz-no-match' } });
      expect(screen.getByText(/No questions match/i)).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Reset Filters' }));
      expect(screen.getByText(BUILTIN_QUESTIONS[0].title)).toBeInTheDocument();

      // Difficulty filter card toggle on & off + toolbar Reset
      const easyCard = screen.getAllByText('Easy')[0];
      fireEvent.click(easyCard);
      fireEvent.click(screen.getByRole('button', { name: /^Reset$/i }));
      fireEvent.click(easyCard);
      fireEvent.click(easyCard);

      // Select question, Pick Random, New Question
      fireEvent.click(screen.getByText(BUILTIN_QUESTIONS[0].title));
      expect(onSelect).toHaveBeenCalledWith(BUILTIN_QUESTIONS[0].id);

      fireEvent.click(screen.getByRole('button', { name: /Pick Random/i }));
      expect(onRandom).toHaveBeenCalledTimes(1);

      fireEvent.click(screen.getByRole('button', { name: /New Question/i }));
      expect(onStudio).toHaveBeenCalledTimes(1);
    });

    it('renders empty state cleanly when questions list is empty', () => {
      render(
        <QuestionsLibrary
          questions={[]}
          progress={{}}
          onSelectQuestion={vi.fn()}
          onPickRandom={vi.fn()}
          onOpenStudio={vi.fn()}
        />,
      );
      expect(screen.getAllByText('0%').length).toBeGreaterThan(0);
      expect(screen.getByText(/No questions match your current filters/i)).toBeInTheDocument();
    });
  });

  describe('CrashCourseView', () => {
    it('renders empty state when no lessons are provided', () => {
      render(<CrashCourseView lessons={[]} />);
      expect(
        screen.getByText(/No crash course lessons available yet/i),
      ).toBeInTheDocument();
    });

    it('navigates via sidebar and Next/Previous boundaries, renders complexity badges and takeaways, and copies code', async () => {
      vi.useFakeTimers();
      const writeText = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText },
        configurable: true,
      });

      const customLessons: CrashCourseLesson[] = [
        {
          id: 'lesson-1',
          order: 1,
          title: 'Arrays & Complexity',
          subtitle: 'Foundations',
          category: 'Core',
          durationLabel: '10 min',
          summary: 'Summary of lesson 1.',
          sections: [
            {
              heading: 'Overview',
              body: 'Paragraph one.\n\nParagraph two.',
              code: {
                language: 'javascript',
                snippet: 'const arr = [1, 2, 3];',
              },
            },
          ],
          complexityTable: [
            { operation: 'Index Access', average: 'O(1)', worst: 'O(1)' },
            { operation: 'Binary Search', average: 'O(log n)', worst: 'O(log n)' },
            { operation: 'Linear Scan', average: 'O(n)', worst: 'O(n)' },
            { operation: 'Nested Loop', average: 'O(n²)', worst: 'O(2^n)' },
          ],
          keyTakeaways: ['Master Big-O tradeoffs.', 'Prefer contiguous memory.'],
        },
        {
          id: 'lesson-2',
          order: 2,
          title: 'Trees & Graphs',
          subtitle: 'Hierarchical structures',
          category: 'Structures',
          durationLabel: '15 min',
          summary: 'Summary of lesson 2.',
          sections: [
            {
              heading: 'Traversals',
              body: 'DFS and BFS.',
            },
          ],
          keyTakeaways: ['Use queues for BFS.'],
        },
      ];

      render(<CrashCourseView lessons={customLessons} />);

      // First lesson: no Previous button, Next button present
      expect(screen.getAllByText('Arrays & Complexity').length).toBeGreaterThan(0);
      expect(screen.queryByRole('button', { name: /Previous Lesson/i })).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Next Lesson/i })).toBeInTheDocument();

      // Complexity table & key takeaways rendered
      expect(screen.getByText('Big-O Time Complexity Reference')).toBeInTheDocument();
      expect(screen.getAllByText('O(log n)').length).toBeGreaterThan(0);
      expect(screen.getByText('O(n²)')).toBeInTheDocument();
      expect(screen.getByText('O(2^n)')).toBeInTheDocument();
      expect(screen.getByText('Master Big-O tradeoffs.')).toBeInTheDocument();

      // Copy code snippet -> shows Copied -> resets after timeout
      const copyBtn = screen.getByRole('button', { name: /Copy/i });
      await act(async () => {
        fireEvent.click(copyBtn);
        await Promise.resolve();
      });
      expect(writeText).toHaveBeenCalledWith('const arr = [1, 2, 3];');
      expect(screen.getByText('Copied')).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(1900);
      });
      expect(screen.getByText('Copy')).toBeInTheDocument();

      // Clipboard rejection handled gracefully
      writeText.mockRejectedValueOnce(new Error('Clipboard blocked'));
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Copy/i }));
        await Promise.resolve();
      });

      // Navigate via Next Lesson to last lesson
      fireEvent.click(screen.getByRole('button', { name: /Next Lesson/i }));
      expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
      expect(screen.getByText('Use queues for BFS.')).toBeInTheDocument();
      // Last lesson: Previous button present, no Next button
      expect(screen.getByRole('button', { name: /Previous Lesson/i })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Next Lesson/i })).not.toBeInTheDocument();

      // Navigate via Previous Lesson
      fireEvent.click(screen.getByRole('button', { name: /Previous Lesson/i }));
      expect(screen.getByText('Master Big-O tradeoffs.')).toBeInTheDocument();

      // Click lesson directly in sidebar
      const sidebarButtons = screen.getByLabelText('Crash course lessons').querySelectorAll('button');
      fireEvent.click(sidebarButtons[1]);
      expect(screen.getByText('Use queues for BFS.')).toBeInTheDocument();
    });
  });

  describe('AssessmentsView & AssessmentBanner', () => {
    it('renders with 0 attempts and with multiple attempts showing best score and history', () => {
      const onStart = vi.fn();
      const { rerender } = render(
        <AssessmentsView
          assessments={CURATED_ASSESSMENTS}
          questions={BUILTIN_QUESTIONS}
          attempts={[]}
          onStartAssessment={onStart}
        />,
      );

      expect(screen.getByText('N/A')).toBeInTheDocument();
      expect(screen.getAllByText('Not attempted yet').length).toBe(CURATED_ASSESSMENTS.length);
      expect(screen.queryByText('Recent Assessment History')).not.toBeInTheDocument();

      // Start first assessment
      const startBtns = screen.getAllByRole('button', { name: /Start Assessment/i });
      fireEvent.click(startBtns[0]);
      expect(onStart).toHaveBeenCalledWith(CURATED_ASSESSMENTS[0]);

      // Rerender with multiple attempts (same assessment with higher/lower score + unknown assessment)
      const firstId = CURATED_ASSESSMENTS[0].id;
      const secondId = CURATED_ASSESSMENTS[1].id;
      rerender(
        <AssessmentsView
          assessments={CURATED_ASSESSMENTS}
          questions={BUILTIN_QUESTIONS}
          attempts={[
            {
              assessmentId: firstId,
              startedAt: '2026-01-01T10:00:00.000Z',
              completedAt: '2026-01-01T10:30:00.000Z',
              passedQuestionIds: [CURATED_ASSESSMENTS[0].questionIds[0]],
              scorePercent: 50,
            },
            {
              assessmentId: firstId,
              startedAt: '2026-01-02T10:00:00.000Z',
              completedAt: '2026-01-02T10:30:00.000Z',
              passedQuestionIds: CURATED_ASSESSMENTS[0].questionIds,
              scorePercent: 100,
            },
            {
              assessmentId: secondId,
              startedAt: '2026-01-03T10:00:00.000Z',
              passedQuestionIds: [],
              scorePercent: 0,
            },
            {
              assessmentId: 'archived-assessment',
              startedAt: '',
              passedQuestionIds: [],
              scorePercent: 25,
            },
          ]}
          onStartAssessment={onStart}
        />,
      );

      expect(screen.getByText('Recent Assessment History')).toBeInTheDocument();
      expect(screen.getByText('4 runs')).toBeInTheDocument();
      expect(screen.getByText('2 attempts')).toBeInTheDocument();
      expect(screen.getAllByText('100%').length).toBeGreaterThan(0);
      expect(screen.getByText('archived-assessment')).toBeInTheDocument();
      expect(screen.getAllByRole('button', { name: /Retake Assessment/i }).length).toBe(2);
    });

    it('ticks countdown timer with fake timers, handles hours/warning/critical/time-up, switches questions, and finishes', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-06-01T12:00:00.000Z'));

      const longAssessment: Assessment = {
        ...CURATED_ASSESSMENTS[0],
        durationMinutes: 65, // > 1 hour to exercise hrs > 0 formatting
      };
      const onSelectQuestion = vi.fn();
      const onFinish = vi.fn();

      const { rerender } = render(
        <AssessmentBanner
          assessment={longAssessment}
          questions={BUILTIN_QUESTIONS}
          currentQuestionId={longAssessment.questionIds[0]}
          passedQuestionIds={[longAssessment.questionIds[0]]}
          startedAt="2026-06-01T12:00:00.000Z"
          onSelectQuestion={onSelectQuestion}
          onFinishAssessment={onFinish}
        />,
      );

      // Initial 1:05:00
      expect(screen.getByText('1:05:00')).toBeInTheDocument();

      // Advance 1 second -> 1:04:59
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(screen.getByText('1:04:59')).toBeInTheDocument();

      // Click second question tab
      fireEvent.click(screen.getByRole('button', { name: /Q2/i }));
      expect(onSelectQuestion).toHaveBeenCalledWith(longAssessment.questionIds[1]);

      // Advance into warning range (<= 10 min left, i.e., 60 min elapsed -> 5 min left)
      act(() => {
        vi.advanceTimersByTime(60 * 60 * 1000);
      });
      expect(screen.getByText('04:59')).toBeInTheDocument();

      // Advance into critical range (<= 2 min left)
      act(() => {
        vi.advanceTimersByTime(4 * 60 * 1000);
      });
      expect(screen.getByText('00:59')).toBeInTheDocument();

      // Advance past expiration -> Time's Up
      act(() => {
        vi.advanceTimersByTime(60 * 1000);
      });
      expect(screen.getByText("Time's Up")).toBeInTheDocument();

      // Rerender with non-current passed question tab to cover passed non-current styling
      rerender(
        <AssessmentBanner
          assessment={longAssessment}
          questions={BUILTIN_QUESTIONS}
          currentQuestionId={longAssessment.questionIds[1]}
          passedQuestionIds={[longAssessment.questionIds[0]]}
          startedAt="2026-06-01T12:00:00.000Z"
          onSelectQuestion={onSelectQuestion}
          onFinishAssessment={onFinish}
        />,
      );

      fireEvent.click(screen.getByRole('button', { name: /Finish Assessment/i }));
      expect(onFinish).toHaveBeenCalledTimes(1);
    });
  });

  describe('QuestionStudio', () => {
    it('filters left question list, selects existing, duplicates, opens in workspace, and handles empty list', () => {
      const onSave = vi.fn().mockResolvedValue(undefined);
      const onDelete = vi.fn().mockResolvedValue(undefined);
      const onOpen = vi.fn();

      // Pick questions spanning all 4 difficulties plus a custom question
      const easyQ = BUILTIN_QUESTIONS.find((q) => q.difficulty === 'Easy')!;
      const medQ = BUILTIN_QUESTIONS.find((q) => q.difficulty === 'Medium')!;
      const hardQ = BUILTIN_QUESTIONS.find((q) => q.difficulty === 'Hard')!;
      const customQ = makeCustomQuestion({ difficulty: 'Very Hard' });
      const sampleQuestions = [easyQ, medQ, hardQ, customQ];

      const { unmount } = render(
        <QuestionStudio
          questions={sampleQuestions}
          onSaveQuestion={onSave}
          onDeleteQuestion={onDelete}
          onOpenInWorkspace={onOpen}
        />,
      );

      // Filter by source: custom -> only customQ
      fireEvent.click(screen.getByRole('button', { name: /^custom$/i }));
      expect(screen.getByText('1 / 4')).toBeInTheDocument();

      // Filter by source: Built-in -> 3 built-in
      fireEvent.click(screen.getByRole('button', { name: /^Built-in$/i }));
      expect(screen.getByText('3 / 4')).toBeInTheDocument();

      // Back to all
      fireEvent.click(screen.getByRole('button', { name: /^all$/i }));
      expect(screen.getByText('4 / 4')).toBeInTheDocument();

      // Search filter (matching and non-matching)
      const filterInput = screen.getByPlaceholderText('Filter questions...');
      fireEvent.change(filterInput, { target: { value: 'zzzz-none' } });
      expect(screen.getByText('No matching questions.')).toBeInTheDocument();

      fireEvent.change(filterInput, { target: { value: medQ.title } });
      expect(screen.getByText('1 / 4')).toBeInTheDocument();

      // Select existing question
      fireEvent.click(screen.getByText(medQ.title));
      expect((screen.getByLabelText(/Question Title/i) as HTMLInputElement).value).toBe(medQ.title);

      // Open in Workspace
      fireEvent.click(screen.getByRole('button', { name: /Open in Workspace/i }));
      expect(onOpen).toHaveBeenCalledWith(medQ.id);

      // Duplicate to Customize
      fireEvent.click(screen.getByTitle('Duplicate to Customize'));
      expect(screen.getByDisplayValue(`${medQ.title} (Custom)`)).toBeInTheDocument();
      expect(screen.getByText(/Duplicated/i)).toBeInTheDocument();

      unmount();

      // Empty questions list initializes in new custom question mode
      render(
        <QuestionStudio
          questions={[]}
          onSaveQuestion={onSave}
          onDeleteQuestion={onDelete}
          onOpenInWorkspace={onOpen}
        />,
      );
      expect(screen.getByText('New Custom Question')).toBeInTheDocument();
    });

    it('creates a new question, validates required fields, edits all details/constraints/hints, and saves', async () => {
      const onSave = vi.fn().mockResolvedValue(undefined);
      render(
        <QuestionStudio
          questions={BUILTIN_QUESTIONS.slice(0, 2)}
          onSaveQuestion={onSave}
          onDeleteQuestion={vi.fn()}
          onOpenInWorkspace={vi.fn()}
        />,
      );

      fireEvent.click(screen.getByRole('button', { name: /Create New Question/i }));
      expect(screen.getByText('New Custom Question')).toBeInTheDocument();

      // Empty title validation error
      fireEvent.click(screen.getByRole('button', { name: /Save Question/i }));
      expect(screen.getByText('Please enter a question title.')).toBeInTheDocument();

      // Fill title, clear function name -> function name validation error
      fireEvent.change(screen.getByLabelText(/Question Title/i), {
        target: { value: 'My Studio Problem' },
      });
      fireEvent.change(screen.getByLabelText(/Function Name/i), {
        target: { value: '   ' },
      });
      fireEvent.click(screen.getByRole('button', { name: /Save Question/i }));
      expect(screen.getByText('Please enter a function name.')).toBeInTheDocument();

      // Fill all detail fields
      fireEvent.change(screen.getByLabelText(/Difficulty/i), {
        target: { value: 'Hard' },
      });
      fireEvent.change(screen.getByLabelText(/Category/i), {
        target: { value: 'Graphs' },
      });
      fireEvent.change(screen.getByLabelText(/Function Name/i), {
        target: { value: 'findPath' },
      });
      fireEvent.change(screen.getByLabelText(/Parameter Names/i), {
        target: { value: 'graph, start, end' },
      });
      fireEvent.change(screen.getByLabelText(/Output Comparison Mode/i), {
        target: { value: 'unordered_array' },
      });
      fireEvent.change(screen.getByLabelText(/Problem Statement/i), {
        target: { value: 'Find shortest path in graph.' },
      });
      fireEvent.change(screen.getByLabelText(/Sample Input/i), {
        target: { value: 'graph = [[1], [0]]' },
      });
      fireEvent.change(screen.getByLabelText(/Sample Output/i), {
        target: { value: '[0, 1]' },
      });
      fireEvent.change(screen.getByLabelText(/Optimal Time Complexity/i), {
        target: { value: 'O(V + E)' },
      });
      fireEvent.change(screen.getByLabelText(/Optimal Space Complexity/i), {
        target: { value: 'O(V)' },
      });
      fireEvent.change(screen.getByLabelText(/Complexity Notes/i), {
        target: { value: 'Standard BFS' },
      });

      // Constraints: edit, add, edit new, remove first
      const addButtons = screen.getAllByRole('button', { name: /^Add$/i });
      fireEvent.change(screen.getByPlaceholderText('Constraint 1'), {
        target: { value: '1 <= V <= 1000' },
      });
      fireEvent.click(addButtons[0]);
      fireEvent.change(screen.getByPlaceholderText('Constraint 2'), {
        target: { value: 'No negative edges' },
      });
      fireEvent.click(screen.getAllByRole('button', { name: 'Remove constraint' })[0]);

      // Hints: edit, add, edit new, remove first
      fireEvent.change(screen.getByPlaceholderText('Hint 1'), {
        target: { value: 'Use BFS queue' },
      });
      fireEvent.click(addButtons[1]);
      fireEvent.change(screen.getByPlaceholderText('Hint 2'), {
        target: { value: 'Track visited nodes' },
      });
      fireEvent.click(screen.getAllByRole('button', { name: 'Remove hint' })[0]);

      // Save
      fireEvent.click(screen.getByRole('button', { name: /Save Question/i }));
      await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));

      const [savedQ, isNew] = onSave.mock.calls[0] as [Question, boolean];
      expect(isNew).toBe(true);
      expect(savedQ.title).toBe('My Studio Problem');
      expect(savedQ.difficulty).toBe('Hard');
      expect(savedQ.category).toBe('Graphs');
      expect(savedQ.functionName).toBe('findPath');
      expect(savedQ.parameterNames).toEqual(['graph', 'start', 'end']);
      expect(savedQ.orderComparator).toBe('unordered_array');
      expect(savedQ.constraints).toEqual(['No negative edges']);
      expect(savedQ.hints).toEqual(['Track visited nodes']);
      expect(savedQ.optimalComplexity).toEqual({
        time: 'O(V + E)',
        space: 'O(V)',
        notes: 'Standard BFS',
      });
    });

    it('edits Starter Code & Solution tabs across JavaScript, TypeScript, and Python', async () => {
      const onSave = vi.fn().mockResolvedValue(undefined);
      render(
        <QuestionStudio
          questions={BUILTIN_QUESTIONS.slice(0, 1)}
          onSaveQuestion={onSave}
          onDeleteQuestion={vi.fn()}
          onOpenInWorkspace={vi.fn()}
        />,
      );

      fireEvent.click(screen.getByRole('button', { name: /Starter & Solution Code/i }));

      // Edit solution metadata
      fireEvent.change(screen.getByLabelText(/Solution Approach Name/i), {
        target: { value: 'Hash Table Pass' },
      });
      fireEvent.change(screen.getByLabelText(/Solution Time/i), {
        target: { value: 'O(n)' },
      });
      fireEvent.change(screen.getByLabelText(/Solution Space/i), {
        target: { value: 'O(n)' },
      });
      fireEvent.change(screen.getByLabelText(/Solution Explanation/i), {
        target: { value: 'Store visited numbers in a hash map.' },
      });

      // Edit JS starter & solution
      const getStarterArea = () =>
        screen.getAllByRole('textbox').find((el) => el.tagName === 'TEXTAREA' && el.getAttribute('rows') === '8')!;
      fireEvent.change(getStarterArea(), { target: { value: '// js starter' } });
      fireEvent.change(screen.getByLabelText(/Solution Implementation \(javascript\)/i), {
        target: { value: '// js solution' },
      });

      // Switch to TypeScript
      fireEvent.click(screen.getByRole('button', { name: 'TypeScript' }));
      fireEvent.change(getStarterArea(), { target: { value: '// ts starter' } });
      fireEvent.change(screen.getByLabelText(/Solution Implementation \(typescript\)/i), {
        target: { value: '// ts solution' },
      });

      // Switch to Python
      fireEvent.click(screen.getByRole('button', { name: 'Python' }));
      fireEvent.change(getStarterArea(), { target: { value: '# py starter' } });
      fireEvent.change(screen.getByLabelText(/Solution Implementation \(python\)/i), {
        target: { value: '# py solution' },
      });

      fireEvent.click(screen.getByRole('button', { name: /Save Question/i }));
      await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));

      const [savedQ, isNew] = onSave.mock.calls[0] as [Question, boolean];
      expect(isNew).toBe(false);
      expect(savedQ.starterCode.javascript).toBe('// js starter');
      expect(savedQ.starterCode.typescript).toBe('// ts starter');
      expect(savedQ.starterCode.python).toBe('# py starter');
      expect(savedQ.solutions[0].name).toBe('Hash Table Pass');
      expect(savedQ.solutions[0].code.javascript).toBe('// js solution');
      expect(savedQ.solutions[0].code.typescript).toBe('// ts solution');
      expect(savedQ.solutions[0].code.python).toBe('# py solution');
    });

    it('adds, edits, validates invalid/valid JSON, and removes test cases', async () => {
      const onSave = vi.fn().mockResolvedValue(undefined);
      render(
        <QuestionStudio
          questions={[makeCustomQuestion({ testCases: [] })]}
          onSaveQuestion={onSave}
          onDeleteQuestion={vi.fn()}
          onOpenInWorkspace={vi.fn()}
        />,
      );

      fireEvent.click(screen.getByRole('button', { name: /Test Cases \(0\)/i }));
      expect(screen.getByText(/No test cases yet/i)).toBeInTheDocument();

      // Add a test case
      fireEvent.click(screen.getByRole('button', { name: /Add Test Case/i }));
      expect(screen.getByDisplayValue('Test Case 1')).toBeInTheDocument();

      // Edit test case name and toggle hidden checkbox
      fireEvent.change(screen.getByDisplayValue('Test Case 1'), {
        target: { value: 'Edge Case' },
      });
      const hiddenCheckbox = screen.getByLabelText(/Hidden Test/i) as HTMLInputElement;
      fireEvent.click(hiddenCheckbox);
      expect(hiddenCheckbox.checked).toBe(true);

      const textareas = screen.getAllByRole('textbox').filter((el) => el.tagName === 'TEXTAREA');
      const inputArea = textareas[0];
      const expectedArea = textareas[1];

      // Invalid Input JSON (malformed) -> shows Invalid JSON badge and blocks save
      fireEvent.change(inputArea, { target: { value: '{bad json' } });
      expect(screen.getByText('Invalid JSON')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /Save Question/i }));
      expect(screen.getByText(/has invalid Input JSON/i)).toBeInTheDocument();
      expect(onSave).not.toHaveBeenCalled();

      // Valid Input JSON object, invalid Expected JSON -> blocks save
      fireEvent.change(inputArea, { target: { value: '{"array":[1,2],"targetSum":3}' } });
      fireEvent.change(expectedArea, { target: { value: '[unclosed' } });
      fireEvent.click(screen.getByRole('button', { name: /Save Question/i }));
      expect(screen.getByText(/has invalid Expected JSON/i)).toBeInTheDocument();
      expect(onSave).not.toHaveBeenCalled();

      // Fix Expected JSON -> saves successfully
      fireEvent.change(expectedArea, { target: { value: '[1, 2]' } });
      fireEvent.click(screen.getByRole('button', { name: /Save Question/i }));
      await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
      const [savedQ] = onSave.mock.calls[0] as [Question, boolean];
      expect(savedQ.testCases).toHaveLength(1);
      expect(savedQ.testCases[0].name).toBe('Edge Case');
      expect(savedQ.testCases[0].isHidden).toBe(true);
      expect(savedQ.testCases[0].expected).toEqual([1, 2]);

      // Remove test case -> back to empty state
      fireEvent.click(screen.getByRole('button', { name: 'Remove test case' }));
      expect(screen.getByText(/No test cases yet/i)).toBeInTheDocument();
    });

    it('deletes a custom question with confirmation and handles save/delete errors', async () => {
      const customQ = makeCustomQuestion();
      const onSave = vi.fn().mockRejectedValueOnce(new Error('Disk full'));
      const onDelete = vi
        .fn()
        .mockRejectedValueOnce(new Error('Delete denied'))
        .mockResolvedValue(undefined);

      const { unmount } = render(
        <QuestionStudio
          questions={[customQ, BUILTIN_QUESTIONS[0]]}
          onSaveQuestion={onSave}
          onDeleteQuestion={onDelete}
          onOpenInWorkspace={vi.fn()}
        />,
      );

      // Save failure shows error toast
      fireEvent.click(screen.getByRole('button', { name: /Save Question/i }));
      await waitFor(() => {
        expect(screen.getByText('Save failed: Disk full')).toBeInTheDocument();
      });

      // Delete first click -> Confirm Delete?
      fireEvent.click(screen.getByRole('button', { name: /^Delete$/i }));
      expect(screen.getByRole('button', { name: /Confirm Delete\?/i })).toBeInTheDocument();
      expect(onDelete).not.toHaveBeenCalled();

      // Second click -> rejects with error
      fireEvent.click(screen.getByRole('button', { name: /Confirm Delete\?/i }));
      await waitFor(() => {
        expect(screen.getByText('Delete failed: Delete denied')).toBeInTheDocument();
      });

      // Confirm Delete again -> succeeds and selects remaining question
      fireEvent.click(screen.getByRole('button', { name: /Confirm Delete\?/i }));
      await waitFor(() => {
        expect(screen.getByText('Custom question deleted.')).toBeInTheDocument();
      });
      expect(screen.getByDisplayValue(BUILTIN_QUESTIONS[0].title)).toBeInTheDocument();
      unmount();

      // Deleting the only question switches to Create New mode
      const onDeleteLast = vi.fn().mockResolvedValue(undefined);
      render(
        <QuestionStudio
          questions={[customQ]}
          onSaveQuestion={vi.fn()}
          onDeleteQuestion={onDeleteLast}
          onOpenInWorkspace={vi.fn()}
        />,
      );
      fireEvent.click(screen.getByRole('button', { name: /^Delete$/i }));
      fireEvent.click(screen.getByRole('button', { name: /Confirm Delete\?/i }));
      await waitFor(() => {
        expect(screen.getByText('New Custom Question')).toBeInTheDocument();
      });
    });

    it('exports all questions as JSON and imports valid & invalid JSON files', async () => {
      const onSave = vi.fn().mockResolvedValue(undefined);
      const createObjectURL = vi.fn().mockReturnValue('blob:mock-url');
      const revokeObjectURL = vi.fn();
      vi.stubGlobal('URL', {
        ...URL,
        createObjectURL,
        revokeObjectURL,
      });
      const clickSpy = vi
        .spyOn(HTMLAnchorElement.prototype, 'click')
        .mockImplementation(() => {});

      const { container } = render(
        <QuestionStudio
          questions={BUILTIN_QUESTIONS.slice(0, 2)}
          onSaveQuestion={onSave}
          onDeleteQuestion={vi.fn()}
          onOpenInWorkspace={vi.fn()}
        />,
      );

      // Export All
      fireEvent.click(screen.getByRole('button', { name: /Export All/i }));
      expect(createObjectURL).toHaveBeenCalledTimes(1);
      expect(clickSpy).toHaveBeenCalledTimes(1);
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');
      expect(screen.getByText('Exported 2 questions to JSON.')).toBeInTheDocument();

      // Click Import JSON button triggers hidden file input
      const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
      const inputClickSpy = vi.spyOn(fileInput, 'click').mockImplementation(() => {});
      fireEvent.click(screen.getByRole('button', { name: /Import JSON/i }));
      expect(inputClickSpy).toHaveBeenCalledTimes(1);

      // Import valid JSON array (1 valid + 1 invalid skipped)
      const validFile = {
        text: async () =>
          JSON.stringify([
            { title: 'Imported Problem', functionName: 'importedFn' },
            { title: 'Missing Function' },
          ]),
      } as unknown as File;
      fireEvent.change(fileInput, { target: { files: [validFile] } });
      await waitFor(() => {
        expect(screen.getByText('Imported 1 question.')).toBeInTheDocument();
      });
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Imported Problem',
          functionName: 'importedFn',
          isCustom: true,
        }),
        true,
      );

      // Import valid single object (non-array)
      const singleFile = {
        text: async () =>
          JSON.stringify({
            id: 'single-1',
            slug: 'single-1',
            title: 'Single Imported',
            functionName: 'singleFn',
            constraints: ['c1'],
            hints: ['h1'],
            testCases: [],
            solutions: [],
          }),
      } as unknown as File;
      fireEvent.change(fileInput, { target: { files: [singleFile] } });
      await waitFor(() => {
        expect(onSave).toHaveBeenCalledTimes(2);
      });

      // Import JSON with no valid questions
      const emptyValidFile = {
        text: async () => JSON.stringify([{ bad: true }]),
      } as unknown as File;
      fireEvent.change(fileInput, { target: { files: [emptyValidFile] } });
      await waitFor(() => {
        expect(screen.getByText('No valid questions found in JSON file.')).toBeInTheDocument();
      });

      // Import malformed JSON
      const malformedFile = {
        text: async () => '{invalid-json',
      } as unknown as File;
      fireEvent.change(fileInput, { target: { files: [malformedFile] } });
      await waitFor(() => {
        expect(screen.getByText(/Import failed:/i)).toBeInTheDocument();
      });
    });
  });

  describe('App Integration', () => {
    it('hydrates from API, picks random, runs/submits code, updates layout/fontSize, and navigates back', async () => {
      const mockFetch = makeMockFetch();
      vi.stubGlobal('fetch', mockFetch);

      render(<App />);
      await waitFor(() => {
        expect(screen.getByText('Question Library')).toBeInTheDocument();
      });
      expect(mockFetch).toHaveBeenCalledWith('/api/questions', expect.any(Object));
      expect(mockFetch).toHaveBeenCalledWith('/api/state', expect.any(Object));

      // Pick random question -> opens WorkspaceView
      fireEvent.click(screen.getByRole('button', { name: /Pick Random/i }));
      await waitFor(() => {
        expect(screen.getByTestId('mock-codemirror')).toBeInTheDocument();
      });

      // Toggle layout mode (Split -> 4-Pane)
      fireEvent.click(screen.getByTitle('2-Column Split Layout'));
      fireEvent.click(screen.getByTitle('4-Pane Quad Layout'));

      // Update font size (A+ and A-)
      fireEvent.click(screen.getByRole('button', { name: 'Increase font size' }));
      expect(screen.getByText('15')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Decrease font size' }));
      expect(screen.getByText('14')).toBeInTheDocument();

      // Run code in normal mode
      fireEvent.click(screen.getByTitle(/Run sample and custom tests/i));
      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledWith(
          '/api/run',
          expect.objectContaining({ method: 'POST' }),
        );
      });

      // Submit code in normal mode
      fireEvent.click(screen.getByRole('button', { name: /Submit/i }));
      await waitFor(() => {
        expect(screen.getAllByText(/2\/2/i).length).toBeGreaterThan(0);
      });

      // Wait for debounced state save
      await waitFor(
        () => {
          expect(mockFetch).toHaveBeenCalledWith(
            '/api/state',
            expect.objectContaining({ method: 'PUT' }),
          );
        },
        { timeout: 1500 },
      );

      // Navigate to next question if enabled, then back to Question Library
      const nextQBtn = screen.getByRole('button', { name: 'Next question' });
      if (!nextQBtn.hasAttribute('disabled')) {
        fireEvent.click(nextQBtn);
      }
      fireEvent.click(screen.getByRole('button', { name: /Questions/i }));
      await waitFor(() => {
        expect(screen.getByText('Question Library')).toBeInTheDocument();
      });

      // Open a question directly from QuestionsLibrary
      fireEvent.click(screen.getByText(BUILTIN_QUESTIONS[0].title));
      await waitFor(() => {
        expect(screen.getByTestId('mock-codemirror')).toBeInTheDocument();
      });
    });

    it('runs assessment mode, submits passing solution to mark question passed, switches tabs, and finishes via Back/Finish', async () => {
      const mockFetch = makeMockFetch({ questions: BUILTIN_QUESTIONS });
      vi.stubGlobal('fetch', mockFetch);

      render(<App />);
      await waitFor(() => {
        expect(screen.getByText('Question Library')).toBeInTheDocument();
      });

      // Navigate to Crash Course then Assessments
      fireEvent.click(screen.getByText('Crash Course'));
      expect(screen.getAllByText(CRASH_COURSE_LESSONS[0].title).length).toBeGreaterThan(0);

      fireEvent.click(screen.getByText('Assessments'));
      expect(screen.getByText(CURATED_ASSESSMENTS[0].title)).toBeInTheDocument();

      // Start first assessment
      const startButtons = screen.getAllByRole('button', { name: /Start Assessment/i });
      fireEvent.click(startButtons[0]);
      await waitFor(() => {
        expect(screen.getByTestId('mock-codemirror')).toBeInTheDocument();
      });

      // Submit code in assessment mode -> marks question passed (1 / N Passed)
      fireEvent.click(screen.getByRole('button', { name: /Submit/i }));
      await waitFor(() => {
        expect(screen.getByText('1')).toBeInTheDocument();
      });

      // Switch to Q2 in AssessmentBanner
      fireEvent.click(screen.getByRole('button', { name: /Q2/i }));

      // Clicking Back in assessment mode finishes the assessment
      fireEvent.click(screen.getByRole('button', { name: /^Questions$/i }));
      await waitFor(() => {
        expect(screen.getByText('Assessment Completed')).toBeInTheDocument();
      });
      expect(
        screen.getByText(
          new RegExp(`1/${CURATED_ASSESSMENTS[0].questionIds.length} passed`, 'i'),
        ),
      ).toBeInTheDocument();

      // Dismiss summary
      fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
      expect(screen.queryByText('Assessment Completed')).not.toBeInTheDocument();
    });

    it('navigates to Studio, saves new question, updates it, opens in Workspace, and deletes it', async () => {
      const mockFetch = makeMockFetch();
      vi.stubGlobal('fetch', mockFetch);

      render(<App />);
      await waitFor(() => {
        expect(screen.getByText('Question Library')).toBeInTheDocument();
      });

      // Click New Question CTA in QuestionsLibrary -> opens Studio
      fireEvent.click(screen.getByRole('button', { name: /New Question/i }));
      expect(screen.getByText('Question Bank')).toBeInTheDocument();

      // Create and save a new custom question
      fireEvent.click(screen.getByRole('button', { name: /Create New Question/i }));
      fireEvent.change(screen.getByLabelText(/Question Title/i), {
        target: { value: 'App Studio Test' },
      });
      fireEvent.click(screen.getByRole('button', { name: /Save Question/i }));
      await waitFor(() => {
        expect(screen.getByText('Saved "App Studio Test" successfully.')).toBeInTheDocument();
      });

      // Update the saved custom question (isNew = false)
      fireEvent.change(screen.getByLabelText(/Question Title/i), {
        target: { value: 'App Studio Test Updated' },
      });
      fireEvent.click(screen.getByRole('button', { name: /Save Question/i }));
      await waitFor(() => {
        expect(
          screen.getByText('Saved "App Studio Test Updated" successfully.'),
        ).toBeInTheDocument();
      });

      // Open Studio question in Workspace
      fireEvent.click(screen.getByRole('button', { name: /Open in Workspace/i }));
      await waitFor(() => {
        expect(screen.getByTestId('mock-codemirror')).toBeInTheDocument();
      });

      // Return to Studio (activeTab remains 'studio') -> select & delete custom question
      fireEvent.click(screen.getByRole('button', { name: /Questions/i }));
      await waitFor(() => {
        expect(screen.getByText('Question Bank')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('App Studio Test Updated'));
      fireEvent.click(screen.getByRole('button', { name: /^Delete$/i }));
      fireEvent.click(screen.getByRole('button', { name: /Confirm Delete\?/i }));
      await waitFor(() => {
        expect(screen.getByText('Custom question deleted.')).toBeInTheDocument();
      });
    });
  });
});
