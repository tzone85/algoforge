import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { WorkspaceView } from '../src/components/workspace/WorkspaceView';
import { PromptPane } from '../src/components/workspace/PromptPane';
import { EditorPane } from '../src/components/workspace/EditorPane';
import { TestsPane } from '../src/components/workspace/TestsPane';
import { OutputPane } from '../src/components/workspace/OutputPane';
import { BUILTIN_QUESTIONS } from '../src/data/questions';
import type {
  Difficulty,
  LanguageId,
  Question,
  QuestionProgress,
  RunCodeResponse,
  TestCase,
} from '../src/shared/types';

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

const q = BUILTIN_QUESTIONS[0];
const q2 = BUILTIN_QUESTIONS[1];
const q3 = BUILTIN_QUESTIONS[2];

const baseProgress: QuestionProgress = {
  status: 'unsolved',
  savedCode: {},
  scratchpad: 'Initial note',
  lastLanguage: 'javascript',
  attempts: 0,
};

const hiddenTestCase: TestCase = q.testCases.find((tc) => tc.isHidden) ?? {
  id: 'hidden-1',
  name: 'Hidden Case 1',
  input: q.testCases[0].input,
  expected: q.testCases[0].expected,
  isHidden: true,
};

const sampleTestCase: TestCase = q.testCases.find((tc) => !tc.isHidden) ?? q.testCases[0];

const passResponse: RunCodeResponse = {
  passedAll: true,
  passedCount: 2,
  totalCount: 2,
  totalDurationMs: 12,
  results: [
    {
      testId: sampleTestCase.id,
      name: sampleTestCase.name,
      passed: true,
      input: sampleTestCase.input,
      expected: sampleTestCase.expected,
      actual: sampleTestCase.expected,
      logs: ['hello log'],
      durationMs: 4,
    },
    {
      testId: hiddenTestCase.id,
      name: hiddenTestCase.name,
      passed: true,
      input: hiddenTestCase.input,
      expected: hiddenTestCase.expected,
      actual: hiddenTestCase.expected,
      logs: [],
      durationMs: 3,
      isHidden: true,
    },
  ],
  rawOutput: '[PASS] Sample 1\n[PASS] Hidden 1',
};

const failResponse: RunCodeResponse = {
  passedAll: false,
  passedCount: 1,
  totalCount: 2,
  totalDurationMs: 9,
  results: [
    {
      testId: sampleTestCase.id,
      name: sampleTestCase.name,
      passed: false,
      input: sampleTestCase.input,
      expected: sampleTestCase.expected,
      actual: undefined,
      logs: ['trace line 1', 'trace line 2'],
      error: 'ReferenceError: x is not defined',
      durationMs: 2,
    },
    {
      testId: hiddenTestCase.id,
      name: hiddenTestCase.name,
      passed: true,
      input: hiddenTestCase.input,
      expected: hiddenTestCase.expected,
      actual: hiddenTestCase.expected,
      logs: [],
      durationMs: 7,
      isHidden: true,
    },
  ],
  rawOutput: '[FAIL] Sample 1\n[PASS] Hidden 1',
};

function mockClipboard(writeTextImpl: (text: string) => Promise<void> = vi.fn().mockResolvedValue(undefined)) {
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: writeTextImpl },
    configurable: true,
    writable: true,
  });
  return writeTextImpl;
}

describe('PromptPane', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders all difficulty badges and all progress status badges', () => {
    const difficulties: Difficulty[] = ['Easy', 'Medium', 'Hard', 'Very Hard'];
    const statuses: { status: QuestionProgress['status']; label: string }[] = [
      { status: 'unsolved', label: 'Unsolved' },
      { status: 'in_progress', label: 'In Progress' },
      { status: 'completed', label: 'Completed' },
    ];

    const { rerender } = render(
      <PromptPane
        question={{ ...q, difficulty: difficulties[0] }}
        progress={{ ...baseProgress, status: statuses[0].status }}
        activeLanguage="javascript"
        onChangeScratchpad={vi.fn()}
        onLoadSolution={vi.fn()}
      />,
    );

    for (let i = 0; i < difficulties.length; i++) {
      const diff = difficulties[i];
      const st = statuses[i % statuses.length];
      rerender(
        <PromptPane
          question={{ ...q, difficulty: diff }}
          progress={{ ...baseProgress, status: st.status }}
          activeLanguage="javascript"
          onChangeScratchpad={vi.fn()}
          onLoadSolution={vi.fn()}
        />,
      );
      expect(screen.getByText(diff)).toBeInTheDocument();
      expect(screen.getByText(st.label)).toBeInTheDocument();
    }
  });

  it('copies sample input and output and handles clipboard errors gracefully', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    mockClipboard(writeText);

    render(
      <PromptPane
        question={q}
        progress={baseProgress}
        activeLanguage="javascript"
        onChangeScratchpad={vi.fn()}
        onLoadSolution={vi.fn()}
      />,
    );

    const copyButtons = screen.getAllByRole('button', { name: /^Copy$/i });
    expect(copyButtons.length).toBe(2);

    // Copy sample input
    await act(async () => {
      fireEvent.click(copyButtons[0]);
      await Promise.resolve();
    });
    expect(writeText).toHaveBeenCalledWith(q.sampleInput);
    expect(screen.getByText('Copied')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1600);
    });
    expect(screen.queryByText('Copied')).not.toBeInTheDocument();

    // Copy sample output
    const copyButtonsAfter = screen.getAllByRole('button', { name: /^Copy$/i });
    await act(async () => {
      fireEvent.click(copyButtonsAfter[1]);
      await Promise.resolve();
    });
    expect(writeText).toHaveBeenCalledWith(q.sampleOutput);
    expect(screen.getByText('Copied')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1600);
    });

    // Clipboard failure should not throw
    writeText.mockRejectedValueOnce(new Error('Clipboard blocked'));
    await act(async () => {
      fireEvent.click(screen.getAllByRole('button', { name: /^Copy$/i })[0]);
      await Promise.resolve();
    });
    expect(screen.queryByText('Copied')).not.toBeInTheDocument();
  });

  it('toggles optimal complexity and progressive hints expand/collapse', () => {
    const richQuestion: Question = {
      ...q,
      prompt: 'Use `hashMap` and **two pointers** to solve.\n\nSecond paragraph.',
      optimalComplexity: {
        time: 'O(n)',
        space: 'O(n)',
        notes: 'Uses a `Map` for **constant** lookup.',
      },
      hints: ['First `hint` text', 'Followup **clue** text'],
    };

    render(
      <PromptPane
        question={richQuestion}
        progress={baseProgress}
        activeLanguage="javascript"
        onChangeScratchpad={vi.fn()}
        onLoadSolution={vi.fn()}
      />,
    );

    // Optimal complexity accordion
    const complexityBtn = screen.getByRole('button', { name: /Optimal Space & Time Complexity/i });
    expect(screen.queryByText('O(n)')).not.toBeInTheDocument();
    fireEvent.click(complexityBtn);
    expect(screen.getAllByText('O(n)').length).toBe(2);
    expect(screen.getByText('constant')).toBeInTheDocument();
    fireEvent.click(complexityBtn);
    expect(screen.queryByText('O(n)')).not.toBeInTheDocument();

    // Progressive hints
    const hint1Btn = screen.getByRole('button', { name: /Hint 1/i });
    const hint2Btn = screen.getByRole('button', { name: /Hint 2/i });

    expect(screen.queryByText(/First/)).not.toBeInTheDocument();
    fireEvent.click(hint1Btn);
    expect(screen.getByText('hint')).toBeInTheDocument();

    fireEvent.click(hint2Btn);
    expect(screen.getByText('clue')).toBeInTheDocument();

    // Collapse Hint 1 while Hint 2 stays open
    fireEvent.click(hint1Btn);
    expect(screen.queryByText('hint')).not.toBeInTheDocument();
    expect(screen.getByText('clue')).toBeInTheDocument();
  });

  it('edits and clears the scratchpad tab', () => {
    const onScratchpad = vi.fn();
    render(
      <PromptPane
        question={q}
        progress={{ ...baseProgress, scratchpad: 'Initial note' }}
        activeLanguage="javascript"
        onChangeScratchpad={onScratchpad}
        onLoadSolution={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Scratchpad/i }));
    const textarea = screen.getByDisplayValue('Initial note');
    fireEvent.change(textarea, { target: { value: 'Updated scratchpad' } });
    expect(onScratchpad).toHaveBeenCalledWith('Updated scratchpad');
    expect(screen.getByText(/Saved /i)).toBeInTheDocument();

    // Clear scratchpad
    fireEvent.click(screen.getByRole('button', { name: /Clear/i }));
    expect(onScratchpad).toHaveBeenCalledWith('');
  });

  it('supports Solutions tab approach switching, language switching, copy, load, and empty states', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    mockClipboard(writeText);
    const onLoad = vi.fn();

    const multiSolQuestion: Question = {
      ...q,
      solutions: [
        {
          name: 'Hash Table',
          timeComplexity: 'O(n)',
          spaceComplexity: 'O(n)',
          explanation: 'Store complements in a `Map`.\n\nFast lookup.',
          code: {
            javascript: 'function solveJS() { return 1; }',
            python: 'def solve_py():\n    return 1',
          },
        },
        {
          name: 'Two Pointers',
          timeComplexity: 'O(n log n)',
          spaceComplexity: 'O(1)',
          explanation: 'Sort then converge **two pointers**.',
          code: {
            python: 'def two_ptr():\n    return 2',
          },
        },
      ],
    };

    const { rerender } = render(
      <PromptPane
        question={multiSolQuestion}
        progress={baseProgress}
        activeLanguage="javascript"
        onChangeScratchpad={vi.fn()}
        onLoadSolution={onLoad}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Solutions/i }));
    expect(screen.getByText(/function solveJS/)).toBeInTheDocument();

    // Switch language to Python
    fireEvent.click(screen.getByRole('button', { name: /^Python$/i }));
    expect(screen.getByText(/def solve_py/)).toBeInTheDocument();

    // Copy solution code
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^Copy$/i }));
      await Promise.resolve();
    });
    expect(writeText).toHaveBeenCalledWith('def solve_py():\n    return 1');
    expect(screen.getByText('Copied')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1900);
    });
    expect(screen.queryByText('Copied')).not.toBeInTheDocument();

    // Load into Editor
    fireEvent.click(screen.getByRole('button', { name: /Load into Editor/i }));
    expect(onLoad).toHaveBeenCalledWith('python', 'def solve_py():\n    return 1');

    // Switch approach to Solution 2 (activeLanguage is 'javascript', which is absent -> falls back to python)
    fireEvent.click(screen.getByRole('button', { name: /Solution 2: Two Pointers/i }));
    expect(screen.getByText(/O\(n log n\)/)).toBeInTheDocument();
    expect(screen.getByText(/def two_ptr/)).toBeInTheDocument();

    // Empty snippet for selected language
    rerender(
      <PromptPane
        question={{
          ...multiSolQuestion,
          solutions: [
            {
              name: 'No Snippets',
              timeComplexity: 'O(1)',
              spaceComplexity: 'O(1)',
              explanation: 'Conceptual only.',
              code: {},
            },
          ],
        }}
        progress={baseProgress}
        activeLanguage="javascript"
        onChangeScratchpad={vi.fn()}
        onLoadSolution={onLoad}
      />,
    );
    expect(screen.getByText(/No solution snippet available/i)).toBeInTheDocument();

    // Empty solutions list
    rerender(
      <PromptPane
        question={{ ...multiSolQuestion, solutions: [] }}
        progress={baseProgress}
        activeLanguage="javascript"
        onChangeScratchpad={vi.fn()}
        onLoadSolution={onLoad}
      />,
    );
    expect(screen.getByText(/No reference solutions available/i)).toBeInTheDocument();
  });

  it('renders Walkthrough tab and parses YouTube, youtu.be, Vimeo, MP4, generic links, invalid URLs, and removes saved video', () => {
    const { container } = render(
      <PromptPane
        question={q}
        progress={baseProgress}
        activeLanguage="javascript"
        onChangeScratchpad={vi.fn()}
        onLoadSolution={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Walkthrough/i }));
    expect(screen.getByText('Conceptual Overview')).toBeInTheDocument();
    expect(screen.getByText('Code Walkthrough')).toBeInTheDocument();
    expect(screen.getByText('Key Takeaways')).toBeInTheDocument();
    expect(screen.getByText(/Attach your own YouTube, Vimeo, or MP4/i)).toBeInTheDocument();

    const input = screen.getByPlaceholderText(/youtube\.com\/watch/i);
    const submitUrl = (url: string) => {
      fireEvent.change(input, { target: { value: url } });
      fireEvent.submit(input.closest('form')!);
    };

    // 1. YouTube watch URL
    submitUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    let iframe = container.querySelector('iframe');
    expect(iframe).toHaveAttribute('src', 'https://www.youtube.com/embed/dQw4w9WgXcQ');
    expect(window.localStorage.getItem(`algoforge_video_${q.id}`)).toBe(
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    );
    expect(screen.getByRole('button', { name: /^Update$/i })).toBeInTheDocument();

    // 2. YouTube already-embed URL
    submitUrl('https://www.youtube.com/embed/abc123');
    iframe = container.querySelector('iframe');
    expect(iframe).toHaveAttribute('src', 'https://www.youtube.com/embed/abc123');

    // 3. youtu.be short URL
    submitUrl('https://youtu.be/xyz789');
    iframe = container.querySelector('iframe');
    expect(iframe).toHaveAttribute('src', 'https://www.youtube.com/embed/xyz789');

    // 4. Vimeo URL
    submitUrl('https://vimeo.com/123456789');
    iframe = container.querySelector('iframe');
    expect(iframe).toHaveAttribute('src', 'https://player.vimeo.com/video/123456789');

    // 5. MP4 direct video URL
    submitUrl('https://cdn.example.com/walkthrough.mp4');
    const video = container.querySelector('video');
    expect(video).toHaveAttribute('src', 'https://cdn.example.com/walkthrough.mp4');

    // 6. Generic HTTPS link
    submitUrl('https://example.com/custom-video-page');
    const link = screen.getByRole('link', { name: /Open Video/i });
    expect(link).toHaveAttribute('href', 'https://example.com/custom-video-page');

    // 7. Unsupported protocol (ftp) -> returns null
    submitUrl('ftp://example.com/video');
    expect(container.querySelector('iframe')).toBeNull();
    expect(container.querySelector('video')).toBeNull();
    expect(screen.queryByRole('link', { name: /Open Video/i })).not.toBeInTheDocument();

    // 8. Malformed URL -> catch returns null
    submitUrl('not-a-valid-url');
    expect(screen.getByText(/Attach your own YouTube, Vimeo, or MP4/i)).toBeInTheDocument();

    // 9. Submit empty URL clears localStorage
    submitUrl('   ');
    expect(window.localStorage.getItem(`algoforge_video_${q.id}`)).toBeNull();

    // 10. Save again and click Remove button
    submitUrl('https://youtu.be/removeMe');
    expect(window.localStorage.getItem(`algoforge_video_${q.id}`)).toBe('https://youtu.be/removeMe');
    fireEvent.click(screen.getByRole('button', { name: /^Remove$/i }));
    expect(window.localStorage.getItem(`algoforge_video_${q.id}`)).toBeNull();
    expect(screen.getByRole('button', { name: /^Attach$/i })).toBeInTheDocument();
  });
});

describe('EditorPane', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('opens language dropdown, selects every language, renders syntax banner for non-live languages, and closes on outside click', () => {
    const onChangeLanguage = vi.fn();
    const languages: { id: LanguageId; label: string; live: boolean }[] = [
      { id: 'javascript', label: 'JavaScript', live: true },
      { id: 'typescript', label: 'TypeScript', live: true },
      { id: 'python', label: 'Python', live: true },
      { id: 'go', label: 'Go', live: false },
      { id: 'java', label: 'Java', live: false },
      { id: 'cpp', label: 'C++', live: false },
    ];

    const { rerender } = render(
      <EditorPane
        language="javascript"
        code=""
        fontSize={14}
        isRunning={false}
        runningMode={null}
        onChangeLanguage={onChangeLanguage}
        onChangeCode={vi.fn()}
        onChangeFontSize={vi.fn()}
        onResetCode={vi.fn()}
        onRun={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );

    for (const lang of languages) {
      // Open dropdown
      fireEvent.click(screen.getByTitle('Select programming language'));
      // Select language option in menu
      const exactRegex = new RegExp(`^${lang.label.replace('+', '\\+')}\\s*(Live|Ref)$`);
      const menuOption = screen.getByRole('button', { name: exactRegex });
      fireEvent.click(menuOption);
      expect(onChangeLanguage).toHaveBeenCalledWith(lang.id);

      // Rerender with that language to verify extensions & banner
      rerender(
        <EditorPane
          language={lang.id}
          code=""
          fontSize={14}
          isRunning={false}
          runningMode={null}
          onChangeLanguage={onChangeLanguage}
          onChangeCode={vi.fn()}
          onChangeFontSize={vi.fn()}
          onResetCode={vi.fn()}
          onRun={vi.fn()}
          onSubmit={vi.fn()}
        />,
      );

      if (lang.live) {
        expect(screen.queryByText(/syntax-highlighted practice/i)).not.toBeInTheDocument();
      } else {
        expect(screen.getByText(/syntax-highlighted practice/i)).toBeInTheDocument();
      }
    }

    // Open dropdown and click outside to close
    fireEvent.click(screen.getByTitle('Select programming language'));
    expect(screen.getAllByText('Ref').length).toBeGreaterThan(0);
    fireEvent.mouseDown(document.body);
    expect(screen.queryByText('Ref')).not.toBeInTheDocument();
  });

  it('enforces font size min/max bounds (11..24)', () => {
    const onChangeFontSize = vi.fn();
    const { rerender } = render(
      <EditorPane
        language="javascript"
        code=""
        fontSize={11}
        isRunning={false}
        runningMode={null}
        onChangeLanguage={vi.fn()}
        onChangeCode={vi.fn()}
        onChangeFontSize={onChangeFontSize}
        onResetCode={vi.fn()}
        onRun={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByLabelText('Decrease font size'));
    expect(onChangeFontSize).toHaveBeenCalledWith(11);
    fireEvent.click(screen.getByLabelText('Increase font size'));
    expect(onChangeFontSize).toHaveBeenCalledWith(12);

    rerender(
      <EditorPane
        language="javascript"
        code=""
        fontSize={24}
        isRunning={false}
        runningMode={null}
        onChangeLanguage={vi.fn()}
        onChangeCode={vi.fn()}
        onChangeFontSize={onChangeFontSize}
        onResetCode={vi.fn()}
        onRun={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByLabelText('Increase font size'));
    expect(onChangeFontSize).toHaveBeenCalledWith(24);
    fireEvent.click(screen.getByLabelText('Decrease font size'));
    expect(onChangeFontSize).toHaveBeenCalledWith(23);
  });

  it('runs, pauses, formats hours, and resets the interview stopwatch with fake timers', () => {
    vi.useFakeTimers();

    render(
      <EditorPane
        language="javascript"
        code=""
        fontSize={14}
        isRunning={false}
        runningMode={null}
        onChangeLanguage={vi.fn()}
        onChangeCode={vi.fn()}
        onChangeFontSize={vi.fn()}
        onResetCode={vi.fn()}
        onRun={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );

    expect(screen.getByText('00:00')).toBeInTheDocument();

    // Start stopwatch
    fireEvent.click(screen.getByTitle('Start interview timer'));
    act(() => {
      vi.advanceTimersByTime(65_000);
    });
    expect(screen.getByText('01:05')).toBeInTheDocument();

    // Advance past 1 hour to cover hh:mm:ss format
    act(() => {
      vi.advanceTimersByTime(3600_000);
    });
    expect(screen.getByText('01:01:05')).toBeInTheDocument();

    // Pause stopwatch
    fireEvent.click(screen.getByTitle('Pause timer'));
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(screen.getByText('01:01:05')).toBeInTheDocument();

    // Reset stopwatch
    fireEvent.click(screen.getByTitle('Reset timer'));
    expect(screen.getByText('00:00')).toBeInTheDocument();
  });

  it('handles 2-step Reset Code auto-cancel timeout and confirmation', () => {
    vi.useFakeTimers();
    const onResetCode = vi.fn();

    render(
      <EditorPane
        language="javascript"
        code="edited"
        fontSize={14}
        isRunning={false}
        runningMode={null}
        onChangeLanguage={vi.fn()}
        onChangeCode={vi.fn()}
        onChangeFontSize={vi.fn()}
        onResetCode={onResetCode}
        onRun={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );

    const resetBtn = screen.getByTitle('Reset code to starter template');
    // Step 1: Enter confirm state
    fireEvent.click(resetBtn);
    expect(screen.getByText('Confirm Reset?')).toBeInTheDocument();
    expect(onResetCode).not.toHaveBeenCalled();

    // Auto-cancel after 3 seconds
    act(() => {
      vi.advanceTimersByTime(3100);
    });
    expect(screen.getByText('Reset')).toBeInTheDocument();
    expect(onResetCode).not.toHaveBeenCalled();

    // Step 1 + Step 2: Confirm reset
    fireEvent.click(resetBtn);
    expect(screen.getByText('Confirm Reset?')).toBeInTheDocument();
    fireEvent.click(resetBtn);
    expect(onResetCode).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Reset')).toBeInTheDocument();
  });

  it('triggers onRun and onSubmit via Ctrl/Cmd+Enter shortcuts and respects isRunning spinner states', () => {
    const onRun = vi.fn();
    const onSubmit = vi.fn();

    const { rerender, container } = render(
      <EditorPane
        language="javascript"
        code=""
        fontSize={14}
        isRunning={false}
        runningMode={null}
        onChangeLanguage={vi.fn()}
        onChangeCode={vi.fn()}
        onChangeFontSize={vi.fn()}
        onResetCode={vi.fn()}
        onRun={onRun}
        onSubmit={onSubmit}
      />,
    );

    const editor = screen.getByTestId('mock-codemirror');

    // Ctrl+Enter -> Run
    fireEvent.keyDown(editor, { key: 'Enter', ctrlKey: true });
    expect(onRun).toHaveBeenCalledTimes(1);

    // Cmd+Enter -> Run
    fireEvent.keyDown(editor, { key: 'Enter', metaKey: true });
    expect(onRun).toHaveBeenCalledTimes(2);

    // Ctrl+Shift+Enter -> Submit
    fireEvent.keyDown(editor, { key: 'Enter', ctrlKey: true, shiftKey: true });
    expect(onSubmit).toHaveBeenCalledTimes(1);

    // Running state (mode = 'run')
    rerender(
      <EditorPane
        language="javascript"
        code=""
        fontSize={14}
        isRunning={true}
        runningMode="run"
        onChangeLanguage={vi.fn()}
        onChangeCode={vi.fn()}
        onChangeFontSize={vi.fn()}
        onResetCode={vi.fn()}
        onRun={onRun}
        onSubmit={onSubmit}
      />,
    );

    const runBtn = screen.getByRole('button', { name: /Run/i });
    const submitBtn = screen.getByRole('button', { name: /Submit/i });
    expect(runBtn).toBeDisabled();
    expect(submitBtn).toBeDisabled();
    expect(container.querySelector('.animate-spin')).toBeInTheDocument();

    // Keyboard shortcut ignored while running
    fireEvent.keyDown(editor, { key: 'Enter', ctrlKey: true });
    expect(onRun).toHaveBeenCalledTimes(2);

    // Running state (mode = 'submit')
    rerender(
      <EditorPane
        language="javascript"
        code=""
        fontSize={14}
        isRunning={true}
        runningMode="submit"
        onChangeLanguage={vi.fn()}
        onChangeCode={vi.fn()}
        onChangeFontSize={vi.fn()}
        onResetCode={vi.fn()}
        onRun={onRun}
        onSubmit={onSubmit}
      />,
    );
    expect(submitBtn.querySelector('.animate-spin')).toBeInTheDocument();
  });
});

describe('TestsPane', () => {
  it('selects sample and hidden tests before and after run, and renders failed diffs/errors', () => {
    const { rerender } = render(
      <TestsPane
        question={q}
        customTests={[]}
        results={null}
        onAddCustomTest={vi.fn()}
        onRemoveCustomTest={vi.fn()}
      />,
    );

    // Sample test selected by default
    expect(screen.getByText('Input')).toBeInTheDocument();
    expect(screen.getByText('Expected Output')).toBeInTheDocument();

    // Select hidden test before run -> locked state
    fireEvent.click(screen.getByRole('button', { name: hiddenTestCase.name }));
    expect(screen.getByText(/hidden evaluation test case/i)).toBeInTheDocument();

    // Rerender with passing results -> hidden test reveals details
    rerender(
      <TestsPane
        question={q}
        customTests={[]}
        results={passResponse.results}
        onAddCustomTest={vi.fn()}
        onRemoveCustomTest={vi.fn()}
      />,
    );
    expect(screen.getByText('2/2 Passed')).toBeInTheDocument();
    expect(screen.getByText('Passed')).toBeInTheDocument();
    expect(screen.getByText('Hidden Test')).toBeInTheDocument();
    expect(screen.getByText('Actual Output')).toBeInTheDocument();

    // Rerender with failing results and select failed sample test
    rerender(
      <TestsPane
        question={q}
        customTests={[]}
        results={failResponse.results}
        onAddCustomTest={vi.fn()}
        onRemoveCustomTest={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: sampleTestCase.name }));
    expect(screen.getByText('1/2 Passed')).toBeInTheDocument();
    expect(screen.getByText('Failed')).toBeInTheDocument();
    expect(screen.getByText(/Error: ReferenceError: x is not defined/i)).toBeInTheDocument();

    // Failed test without error (wrong actual value)
    rerender(
      <TestsPane
        question={q}
        customTests={[]}
        results={[
          {
            ...failResponse.results[0],
            error: undefined,
            actual: [99, 100],
          },
        ]}
        onAddCustomTest={vi.fn()}
        onRemoveCustomTest={vi.fn()}
      />,
    );
    expect(screen.getByText(/99/)).toBeInTheDocument();

    // Empty test cases state
    rerender(
      <TestsPane
        question={{ ...q, testCases: [] }}
        customTests={[]}
        results={null}
        onAddCustomTest={vi.fn()}
        onRemoveCustomTest={vi.fn()}
      />,
    );
    expect(screen.getByText('No test cases defined.')).toBeInTheDocument();
  });

  it('validates custom test JSON errors, submits valid custom tests, and removes custom tests', () => {
    const onAdd = vi.fn();
    const onRemove = vi.fn();

    render(
      <TestsPane
        question={q}
        customTests={[
          {
            id: 'c1',
            name: 'My Custom',
            input: sampleTestCase.input,
            expected: sampleTestCase.expected,
          },
        ]}
        results={null}
        onAddCustomTest={onAdd}
        onRemoveCustomTest={onRemove}
      />,
    );

    // Open Add Custom Test form
    fireEvent.click(screen.getByRole('button', { name: /Add Custom Test/i }));
    expect(screen.getByText('New Custom Test Case')).toBeInTheDocument();

    // Cancel closes form
    fireEvent.click(screen.getByRole('button', { name: /^Cancel$/i }));
    expect(screen.queryByText('New Custom Test Case')).not.toBeInTheDocument();

    // Reopen form
    fireEvent.click(screen.getByRole('button', { name: /Add Custom Test/i }));

    const nameInput = screen.getByPlaceholderText(/Edge Case/i);
    const textareas = document.querySelectorAll('form textarea');
    const inputArea = textareas[0] as HTMLTextAreaElement;
    const expectedArea = textareas[1] as HTMLTextAreaElement;
    const saveBtn = screen.getByRole('button', { name: /Save Test Case/i });

    // 1. Invalid JSON in Input
    fireEvent.change(inputArea, { target: { value: '{bad json' } });
    fireEvent.click(saveBtn);
    expect(screen.getByText(/Invalid JSON in Input:/i)).toBeInTheDocument();
    expect(onAdd).not.toHaveBeenCalled();

    // 2. Non-object JSON in Input (array)
    fireEvent.change(inputArea, { target: { value: '[1, 2, 3]' } });
    fireEvent.click(saveBtn);
    expect(
      screen.getByText(/Input must be a JSON object mapping parameter names to values/i),
    ).toBeInTheDocument();
    expect(onAdd).not.toHaveBeenCalled();

    // 3. Invalid JSON in Expected Output
    fireEvent.change(inputArea, { target: { value: JSON.stringify(sampleTestCase.input) } });
    fireEvent.change(expectedArea, { target: { value: 'invalid!' } });
    fireEvent.click(saveBtn);
    expect(screen.getByText(/Invalid JSON in Expected Output:/i)).toBeInTheDocument();
    expect(onAdd).not.toHaveBeenCalled();

    // 4. Valid submission
    fireEvent.change(nameInput, { target: { value: 'Edge Case Zero' } });
    fireEvent.change(expectedArea, { target: { value: JSON.stringify(sampleTestCase.expected) } });
    fireEvent.click(saveBtn);

    expect(onAdd).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Edge Case Zero',
        input: sampleTestCase.input,
        expected: sampleTestCase.expected,
        isHidden: false,
      }),
    );
    expect(screen.queryByText('New Custom Test Case')).not.toBeInTheDocument();

    // Select custom test and remove it
    fireEvent.click(screen.getByRole('button', { name: /My Custom/i }));
    fireEvent.click(screen.getByTitle('Remove custom test'));
    expect(onRemove).toHaveBeenCalledWith('c1');
  });
});

describe('OutputPane', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders running spinner states, empty state, pass/fail/compileError banners, expandable cards, logs, and Raw Output copy', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    mockClipboard(writeText);

    const { rerender } = render(
      <OutputPane response={null} isRunning={true} runningMode="run" />,
    );
    expect(screen.getByText(/Running sample and custom tests/i)).toBeInTheDocument();

    rerender(<OutputPane response={null} isRunning={true} runningMode="submit" />);
    expect(screen.getByText(/Submitting against all test cases/i)).toBeInTheDocument();

    // Empty state
    rerender(<OutputPane response={null} isRunning={false} runningMode={null} />);
    expect(screen.getByText(/No execution output yet/i)).toBeInTheDocument();

    // All-passed state
    rerender(<OutputPane response={passResponse} isRunning={false} runningMode={null} />);
    expect(screen.getByText('All 2/2 Test Cases Passed')).toBeInTheDocument();
    // Sample 1 has 1 log so it's expanded by default
    expect(screen.getByText('1 log')).toBeInTheDocument();
    expect(screen.getByText('hello log')).toBeInTheDocument();

    // Collapse Sample 1 card (defaultOpen is true while expandedIds[id] is undefined, so 2 clicks toggle to false)
    const sampleBtn = screen.getByRole('button', { name: new RegExp(sampleTestCase.name) });
    fireEvent.click(sampleBtn);
    fireEvent.click(sampleBtn);
    expect(screen.queryByText('hello log')).not.toBeInTheDocument();

    // Expand Hidden 1 card (was collapsed by default because passed & no logs)
    fireEvent.click(screen.getByRole('button', { name: new RegExp(hiddenTestCase.name) }));
    expect(screen.getByText('Expected')).toBeInTheDocument();

    // Partial/failed state with multiple logs and undefined actual
    rerender(<OutputPane response={failResponse} isRunning={false} runningMode={null} />);
    expect(screen.getByText('1/2 Test Cases Passed')).toBeInTheDocument();
    expect(screen.getByText('2 logs')).toBeInTheDocument();
    // Re-expand Sample 1 (it was explicitly collapsed above)
    fireEvent.click(screen.getByRole('button', { name: new RegExp(sampleTestCase.name) }));
    expect(screen.getByText(/trace line 1/)).toBeInTheDocument();
    expect(screen.getByText('ReferenceError: x is not defined')).toBeInTheDocument();
    expect(screen.getByText('undefined')).toBeInTheDocument();

    // Switch to Raw Output tab and copy raw output
    fireEvent.click(screen.getByRole('button', { name: /Raw Output/i }));
    expect(screen.getByText(/\[FAIL\] Sample 1/)).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^Copy$/i }));
      await Promise.resolve();
    });
    expect(writeText).toHaveBeenCalledWith(failResponse.rawOutput);
    expect(screen.getByText('Copied')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1600);
    });
    expect(screen.queryByText('Copied')).not.toBeInTheDocument();

    // Compile error state + Raw Output copy with compileError
    const compileErrResponse: RunCodeResponse = {
      passedAll: false,
      passedCount: 0,
      totalCount: 1,
      totalDurationMs: 1,
      results: [],
      compileError: 'SyntaxError: Unexpected token',
      rawOutput: 'at line 1',
    };
    rerender(<OutputPane response={compileErrResponse} isRunning={false} runningMode={null} />);
    expect(screen.getByText('Compile / Runtime Error')).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^Copy$/i }));
      await Promise.resolve();
    });
    expect(writeText).toHaveBeenCalledWith('SyntaxError: Unexpected token\n\nat line 1');

    // Test Results tab shows Error Details for compileError
    fireEvent.click(screen.getByRole('button', { name: /Test Results/i }));
    expect(screen.getByText('Error Details')).toBeInTheDocument();
    expect(screen.getByText('SyntaxError: Unexpected token')).toBeInTheDocument();

    // Empty rawOutput fallback
    rerender(
      <OutputPane
        response={{ ...passResponse, rawOutput: '' }}
        isRunning={false}
        runningMode={null}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Raw Output/i }));
    expect(screen.getByText('(No raw output captured)')).toBeInTheDocument();
  });
});

describe('WorkspaceView', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('supports quad & split layouts, Prev/Next navigation, status toggle, and assessmentBanner', async () => {
    const onUpdateProgress = vi.fn();
    const onRunCode = vi.fn().mockResolvedValue(passResponse);
    const onSelectQuestion = vi.fn();
    const onBack = vi.fn();
    const onChangeLayout = vi.fn();

    const questions = [q, q2, q3];

    const { rerender } = render(
      <WorkspaceView
        question={q2}
        progress={baseProgress}
        allQuestions={questions}
        layoutMode="quad"
        fontSize={14}
        onChangeLayout={onChangeLayout}
        onChangeFontSize={vi.fn()}
        onUpdateProgress={onUpdateProgress}
        onRunCode={onRunCode}
        onSelectQuestion={onSelectQuestion}
        onBack={onBack}
        assessmentBanner={<div data-testid="assessment-banner">Timed Assessment</div>}
      />,
    );

    expect(screen.getByTestId('assessment-banner')).toBeInTheDocument();
    expect(screen.getByText('2/3')).toBeInTheDocument();

    // Prev / Next navigation
    fireEvent.click(screen.getByLabelText('Previous question'));
    expect(onSelectQuestion).toHaveBeenCalledWith(q.id);
    fireEvent.click(screen.getByLabelText('Next question'));
    expect(onSelectQuestion).toHaveBeenCalledWith(q3.id);

    // Status toggle button: unsolved -> completed
    fireEvent.click(screen.getByTitle('Mark as Completed'));
    expect(onUpdateProgress).toHaveBeenCalledWith(
      q2.id,
      expect.objectContaining({ status: 'completed', completedAt: expect.any(String) }),
    );

    // Layout toggle buttons
    fireEvent.click(screen.getByTitle('2-Column Split Layout'));
    expect(onChangeLayout).toHaveBeenCalledWith('split');
    fireEvent.click(screen.getByTitle('4-Pane Quad Layout'));
    expect(onChangeLayout).toHaveBeenCalledWith('quad');

    // Rerender in split layout with completed status
    rerender(
      <WorkspaceView
        question={q2}
        progress={{ ...baseProgress, status: 'completed' }}
        allQuestions={questions}
        layoutMode="split"
        fontSize={14}
        onChangeLayout={onChangeLayout}
        onChangeFontSize={vi.fn()}
        onUpdateProgress={onUpdateProgress}
        onRunCode={onRunCode}
        onSelectQuestion={onSelectQuestion}
        onBack={onBack}
      />,
    );

    // Status toggle: completed -> unsolved
    fireEvent.click(screen.getByTitle('Marked Completed (click to reset)'));
    expect(onUpdateProgress).toHaveBeenCalledWith(q2.id, {
      status: 'unsolved',
      completedAt: undefined,
    });

    // Switch bottom tabs in split layout
    expect(screen.getByText('Test Cases')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Output$/i }));
    expect(screen.getByText(/No execution output yet/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Tests$/i }));
    expect(screen.getByText('Test Cases')).toBeInTheDocument();

    // Running code in split mode automatically switches bottom tab to Output and displays pass count badge
    fireEvent.click(screen.getByTitle(/Run sample and custom tests/i));
    await waitFor(() => expect(onRunCode).toHaveBeenCalledWith(expect.objectContaining({ mode: 'run' })));
    await waitFor(() => expect(screen.getByText('All 2/2 Test Cases Passed')).toBeInTheDocument());
    expect(screen.getByText('2/2')).toBeInTheDocument();

    // Back button
    fireEvent.click(screen.getByRole('button', { name: /Questions/i }));
    expect(onBack).toHaveBeenCalled();
  });

  it('handles pointer drag on col, leftRow, and rightRow splitters', () => {
    render(
      <WorkspaceView
        question={q}
        progress={baseProgress}
        allQuestions={[q]}
        layoutMode="quad"
        fontSize={14}
        onChangeLayout={vi.fn()}
        onChangeFontSize={vi.fn()}
        onUpdateProgress={vi.fn()}
        onRunCode={vi.fn().mockResolvedValue(passResponse)}
        onSelectQuestion={vi.fn()}
        onBack={vi.fn()}
      />,
    );

    const separators = screen.getAllByRole('separator');
    // In quad layout: [0] leftRow (horizontal), [1] col (vertical), [2] rightRow (horizontal)
    expect(separators).toHaveLength(3);

    const leftRowSep = separators[0];
    const colSep = separators[1];
    const rightRowSep = separators[2];

    const leftCol = leftRowSep.parentElement!;
    const container = colSep.parentElement!;
    const rightCol = rightRowSep.parentElement!;

    vi.spyOn(container, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 1000,
      height: 800,
      right: 1000,
      bottom: 800,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    vi.spyOn(leftCol, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 440,
      height: 800,
      right: 440,
      bottom: 800,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    vi.spyOn(rightCol, 'getBoundingClientRect').mockReturnValue({
      left: 440,
      top: 0,
      width: 560,
      height: 800,
      right: 1000,
      bottom: 800,
      x: 440,
      y: 0,
      toJSON: () => ({}),
    });

    // Drag col splitter to 60% (600 / 1000)
    fireEvent.pointerDown(colSep);
    fireEvent.pointerMove(window, { clientX: 600, clientY: 100 });
    expect(leftCol.style.flexBasis).toBe('60%');
    fireEvent.pointerUp(window);

    // Drag leftRow splitter to 50% (400 / 800)
    fireEvent.pointerDown(leftRowSep);
    fireEvent.pointerMove(window, { clientX: 100, clientY: 400 });
    expect((leftRowSep.previousElementSibling as HTMLElement).style.flexBasis).toBe('50%');
    fireEvent.pointerUp(window);

    // Drag rightRow splitter to 70% (560 / 800)
    fireEvent.pointerDown(rightRowSep);
    fireEvent.pointerMove(window, { clientX: 600, clientY: 560 });
    expect((rightRowSep.previousElementSibling as HTMLElement).style.flexBasis).toBe('70%');
    fireEvent.pointerUp(window);
  });

  it('debounces code save, preserves savedCode on language switch, resets code, loads solution, edits scratchpad, and manages custom tests', () => {
    vi.useFakeTimers();
    const onUpdateProgress = vi.fn();

    render(
      <WorkspaceView
        question={q}
        progress={{
          ...baseProgress,
          savedCode: { python: 'def saved_py(): pass' },
        }}
        allQuestions={[q]}
        layoutMode="quad"
        fontSize={14}
        onChangeLayout={vi.fn()}
        onChangeFontSize={vi.fn()}
        onUpdateProgress={onUpdateProgress}
        onRunCode={vi.fn().mockResolvedValue(passResponse)}
        onSelectQuestion={vi.fn()}
        onBack={vi.fn()}
      />,
    );

    const editor = screen.getByTestId('mock-codemirror') as HTMLTextAreaElement;

    // 1. Debounced code save
    fireEvent.change(editor, { target: { value: 'const x = 1;' } });
    fireEvent.change(editor, { target: { value: 'const x = 2;' } });
    expect(onUpdateProgress).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(360);
    });
    expect(onUpdateProgress).toHaveBeenCalledWith(
      q.id,
      expect.objectContaining({
        lastLanguage: 'javascript',
        savedCode: expect.objectContaining({ javascript: 'const x = 2;' }),
        status: 'in_progress',
      }),
    );

    // 2. Language switch preserves current JS code and restores saved Python code
    fireEvent.change(editor, { target: { value: 'const unsavedJs = 3;' } });
    fireEvent.click(screen.getByTitle('Select programming language'));
    const pyOption = screen
      .getAllByRole('button', { name: /Python/i })
      .find((b) => /Live/.test(b.textContent || ''))!;
    fireEvent.click(pyOption);

    expect(onUpdateProgress).toHaveBeenCalledWith(
      q.id,
      expect.objectContaining({
        lastLanguage: 'python',
        savedCode: expect.objectContaining({
          javascript: 'const unsavedJs = 3;',
          python: 'def saved_py(): pass',
        }),
      }),
    );
    expect(editor.value).toBe('def saved_py(): pass');

    // 3. Reset code (2-step)
    const resetBtn = screen.getByTitle('Reset code to starter template');
    fireEvent.click(resetBtn);
    fireEvent.click(resetBtn);
    expect(editor.value).toBe(q.starterCode.python);

    // 4. Load solution from PromptPane
    fireEvent.click(screen.getByRole('button', { name: /Solutions/i }));
    fireEvent.click(screen.getByRole('button', { name: /Load into Editor/i }));
    expect(onUpdateProgress).toHaveBeenCalledWith(
      q.id,
      expect.objectContaining({
        savedCode: expect.any(Object),
      }),
    );

    // 5. Scratchpad edit
    fireEvent.click(screen.getByRole('button', { name: /Scratchpad/i }));
    fireEvent.change(screen.getByDisplayValue('Initial note'), {
      target: { value: 'Workspace note' },
    });
    expect(onUpdateProgress).toHaveBeenCalledWith(q.id, { scratchpad: 'Workspace note' });

    // 6. Add & remove custom test in TestsPane
    fireEvent.click(screen.getByRole('button', { name: /Add Custom Test/i }));
    fireEvent.click(screen.getByRole('button', { name: /Save Test Case/i }));
    expect(screen.getByText('Custom Test 1')).toBeInTheDocument();
    fireEvent.click(screen.getByTitle('Remove custom test'));
    expect(screen.queryByText('Custom Test 1')).not.toBeInTheDocument();
  });

  it('handles submit completion and run/submit rejection errors', async () => {
    const onUpdateProgress = vi.fn();
    const onRunCode = vi
      .fn()
      .mockRejectedValueOnce(new Error('Sandbox crashed'))
      .mockResolvedValueOnce(passResponse);

    render(
      <WorkspaceView
        question={q}
        progress={baseProgress}
        allQuestions={[q]}
        layoutMode="quad"
        fontSize={14}
        onChangeLayout={vi.fn()}
        onChangeFontSize={vi.fn()}
        onUpdateProgress={onUpdateProgress}
        onRunCode={onRunCode}
        onSelectQuestion={vi.fn()}
        onBack={vi.fn()}
      />,
    );

    // First run rejects -> shows Compile / Runtime Error in OutputPane
    fireEvent.click(screen.getByTitle(/Run sample and custom tests/i));
    await waitFor(() => expect(screen.getByText('Sandbox crashed')).toBeInTheDocument());

    // Second run (Submit) succeeds -> marks completed
    fireEvent.click(screen.getByRole('button', { name: /^Submit$/i }));
    await waitFor(() =>
      expect(onUpdateProgress).toHaveBeenCalledWith(
        q.id,
        expect.objectContaining({
          status: 'completed',
          attempts: 1,
          completedAt: expect.any(String),
        }),
      ),
    );
  });
});
