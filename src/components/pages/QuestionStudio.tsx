import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  FlaskConical,
  Plus,
  Save,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  Category,
  Difficulty,
  Question,
  TestCase,
} from '../../shared/types';

export interface QuestionStudioProps {
  questions: Question[];
  onSaveQuestion: (question: Question, isNew: boolean) => Promise<void> | void;
  onDeleteQuestion: (questionId: string) => Promise<void> | void;
  onOpenInWorkspace: (questionId: string) => void;
}

type StudioTab = 'details' | 'code' | 'tests';
type EditorLang = 'javascript' | 'typescript' | 'python';
type SourceFilter = 'all' | 'custom' | 'builtin';

interface EditableTestCase {
  id: string;
  name: string;
  inputJson: string;
  expectedJson: string;
  isHidden: boolean;
}

interface QuestionDraft {
  id: string;
  slug: string;
  title: string;
  difficulty: Difficulty;
  category: Category;
  functionName: string;
  parameterNamesText: string;
  prompt: string;
  sampleInput: string;
  sampleOutput: string;
  constraints: string[];
  hints: string[];
  optimalTime: string;
  optimalSpace: string;
  optimalNotes: string;
  orderComparator: 'exact' | 'unordered_array' | 'unordered_nested_array';
  starterJs: string;
  starterTs: string;
  starterPy: string;
  solutionName: string;
  solutionTime: string;
  solutionSpace: string;
  solutionExplanation: string;
  solutionJs: string;
  solutionTs: string;
  solutionPy: string;
  testCases: EditableTestCase[];
  isCustom: boolean;
  originalQuestion?: Question;
}

const ALL_DIFFICULTIES: Difficulty[] = ['Easy', 'Medium', 'Hard', 'Very Hard'];

const ALL_CATEGORIES: Category[] = [
  'Arrays',
  'Strings',
  'Linked Lists',
  'Binary Trees',
  'Binary Search Trees',
  'Graphs',
  'Dynamic Programming',
  'Stacks',
  'Heaps',
  'Sorting',
  'Searching',
  'Recursion',
  'Greedy Algorithms',
  'Tries',
  'Famous Algorithms',
];

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function createEmptyDraft(): QuestionDraft {
  const suffix = Date.now().toString(36).slice(-4);
  return {
    id: `custom-question-${suffix}`,
    slug: `custom-question-${suffix}`,
    title: '',
    difficulty: 'Medium',
    category: 'Arrays',
    functionName: 'solveProblem',
    parameterNamesText: 'array, target',
    prompt:
      'Write a function that takes in an array and a target value and returns the expected result.',
    sampleInput: 'array = [1, 2, 3, 4]\ntarget = 5',
    sampleOutput: '[1, 4]',
    constraints: ['1 <= array.length <= 10^5'],
    hints: ['Consider using a hash map for O(1) lookups.'],
    optimalTime: 'O(n)',
    optimalSpace: 'O(n)',
    optimalNotes: 'Where n is the length of the input array.',
    orderComparator: 'exact',
    starterJs: `function solveProblem(array, target) {\n  // Write your code here.\n  return [];\n}\n`,
    starterTs: `function solveProblem(array: number[], target: number): number[] {\n  // Write your code here.\n  return [];\n}\n`,
    starterPy: `def solveProblem(array, target):\n    # Write your code here.\n    return []\n`,
    solutionName: 'Optimal Approach',
    solutionTime: 'O(n)',
    solutionSpace: 'O(n)',
    solutionExplanation:
      'Traverse the input once while maintaining auxiliary state for constant-time lookups.',
    solutionJs: `function solveProblem(array, target) {\n  const seen = new Set();\n  for (const num of array) {\n    const match = target - num;\n    if (seen.has(match)) return [match, num];\n    seen.add(num);\n  }\n  return [];\n}\n`,
    solutionTs: `function solveProblem(array: number[], target: number): number[] {\n  const seen = new Set<number>();\n  for (const num of array) {\n    const match = target - num;\n    if (seen.has(match)) return [match, num];\n    seen.add(num);\n  }\n  return [];\n}\n`,
    solutionPy: `def solveProblem(array, target):\n    seen = set()\n    for num in array:\n        match = target - num\n        if match in seen:\n            return [match, num]\n        seen.add(num)\n    return []\n`,
    testCases: [
      {
        id: 'tc-1',
        name: 'Sample Case 1',
        inputJson: JSON.stringify({ array: [1, 2, 3, 4], target: 5 }, null, 2),
        expectedJson: JSON.stringify([2, 3]),
        isHidden: false,
      },
    ],
    isCustom: true,
  };
}

function questionToDraft(q: Question): QuestionDraft {
  const primarySol = q.solutions[0];
  return {
    id: q.id,
    slug: q.slug,
    title: q.title,
    difficulty: q.difficulty,
    category: q.category,
    functionName: q.functionName,
    parameterNamesText: q.parameterNames.join(', '),
    prompt: q.prompt,
    sampleInput: q.sampleInput,
    sampleOutput: q.sampleOutput,
    constraints: q.constraints.length > 0 ? [...q.constraints] : [''],
    hints: q.hints.length > 0 ? [...q.hints] : [''],
    optimalTime: q.optimalComplexity.time,
    optimalSpace: q.optimalComplexity.space,
    optimalNotes: q.optimalComplexity.notes ?? '',
    orderComparator: q.orderComparator ?? 'exact',
    starterJs: q.starterCode.javascript ?? '',
    starterTs: q.starterCode.typescript ?? '',
    starterPy: q.starterCode.python ?? '',
    solutionName: primarySol?.name ?? 'Optimal Approach',
    solutionTime: primarySol?.timeComplexity ?? q.optimalComplexity.time,
    solutionSpace: primarySol?.spaceComplexity ?? q.optimalComplexity.space,
    solutionExplanation: primarySol?.explanation ?? '',
    solutionJs: primarySol?.code.javascript ?? '',
    solutionTs: primarySol?.code.typescript ?? '',
    solutionPy: primarySol?.code.python ?? '',
    testCases: q.testCases.map((tc) => ({
      id: tc.id,
      name: tc.name,
      inputJson: JSON.stringify(tc.input, null, 2),
      expectedJson: JSON.stringify(tc.expected, null, 2),
      isHidden: Boolean(tc.isHidden),
    })),
    isCustom: Boolean(q.isCustom),
    originalQuestion: q,
  };
}

function validateJsonString(
  raw: string,
): { ok: true; value: unknown } | { ok: false; error: string } {
  try {
    return { ok: true, value: JSON.parse(raw) };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Invalid JSON',
    };
  }
}

export const QuestionStudio: React.FC<QuestionStudioProps> = ({
  questions,
  onSaveQuestion,
  onDeleteQuestion,
  onOpenInWorkspace,
}) => {
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [isNewMode, setIsNewMode] = useState<boolean>(questions.length === 0);
  const [draft, setDraft] = useState<QuestionDraft>(() =>
    questions.length > 0 ? questionToDraft(questions[0]) : createEmptyDraft(),
  );
  const [activeTab, setActiveTab] = useState<StudioTab>('details');
  const [editorLang, setEditorLang] = useState<EditorLang>('javascript');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredQuestions = useMemo(() => {
    const qLower = search.trim().toLowerCase();
    return questions.filter((q) => {
      if (sourceFilter === 'custom' && !q.isCustom) return false;
      if (sourceFilter === 'builtin' && q.isCustom) return false;
      if (qLower) {
        return (
          q.title.toLowerCase().includes(qLower) ||
          q.category.toLowerCase().includes(qLower) ||
          q.difficulty.toLowerCase().includes(qLower)
        );
      }
      return true;
    });
  }, [questions, search, sourceFilter]);

  const showToast = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    window.setTimeout(() => {
      setFeedback((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  };

  const handleSelectExisting = (q: Question) => {
    setIsNewMode(false);
    setConfirmDelete(false);
    setFeedback(null);
    setDraft(questionToDraft(q));
  };

  const handleCreateNew = () => {
    setIsNewMode(true);
    setConfirmDelete(false);
    setFeedback(null);
    setDraft(createEmptyDraft());
    setActiveTab('details');
  };

  const handleDuplicate = (q: Question) => {
    const suffix = Date.now().toString(36).slice(-4);
    const cloned = questionToDraft(q);
    cloned.id = `${q.id}-custom-${suffix}`;
    cloned.slug = `${q.slug}-custom-${suffix}`;
    cloned.title = `${q.title} (Custom)`;
    cloned.isCustom = true;
    cloned.originalQuestion = undefined;
    setIsNewMode(true);
    setConfirmDelete(false);
    setDraft(cloned);
    setActiveTab('details');
    showToast(
      'success',
      `Duplicated "${q.title}". Edit and click Save Question.`,
    );
  };

  const handleExportAll = () => {
    const blob = new Blob([JSON.stringify(questions, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `algoforge-questions-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('success', `Exported ${questions.length} questions to JSON.`);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      const items: Question[] = Array.isArray(parsed)
        ? (parsed as Question[])
        : [parsed as Question];

      let importedCount = 0;
      for (const item of items) {
        if (
          !item ||
          typeof item !== 'object' ||
          !item.title ||
          !item.functionName
        ) {
          continue;
        }
        const safeId =
          item.id ||
          `${slugify(item.title)}-${Date.now().toString(36).slice(-4)}`;
        const normalized: Question = {
          ...item,
          id: safeId,
          slug: item.slug || slugify(item.title) || safeId,
          isCustom: true,
          constraints: Array.isArray(item.constraints) ? item.constraints : [],
          hints: Array.isArray(item.hints) ? item.hints : [],
          testCases: Array.isArray(item.testCases) ? item.testCases : [],
          solutions: Array.isArray(item.solutions) ? item.solutions : [],
          walkthrough: item.walkthrough ?? {
            conceptualOverview: [],
            codeWalkthrough: [],
            keyTakeaways: [],
          },
        };
        await onSaveQuestion(normalized, true);
        importedCount += 1;
      }

      if (importedCount === 0) {
        showToast('error', 'No valid questions found in JSON file.');
      } else {
        showToast(
          'success',
          `Imported ${importedCount} ${importedCount === 1 ? 'question' : 'questions'}.`,
        );
      }
    } catch (err) {
      showToast(
        'error',
        `Import failed: ${err instanceof Error ? err.message : 'Invalid JSON'}`,
      );
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSave = async () => {
    const trimmedTitle = draft.title.trim();
    const trimmedFn = draft.functionName.trim();
    if (!trimmedTitle) {
      showToast('error', 'Please enter a question title.');
      setActiveTab('details');
      return;
    }
    if (!trimmedFn) {
      showToast('error', 'Please enter a function name.');
      setActiveTab('details');
      return;
    }

    const parameterNames = draft.parameterNamesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const parsedTestCases: TestCase[] = [];
    for (let i = 0; i < draft.testCases.length; i++) {
      const tc = draft.testCases[i];
      const inRes = validateJsonString(tc.inputJson);
      if (
        !inRes.ok ||
        typeof inRes.value !== 'object' ||
        inRes.value === null ||
        Array.isArray(inRes.value)
      ) {
        showToast(
          'error',
          `Test case "${tc.name || i + 1}" has invalid Input JSON (must be a JSON object).`,
        );
        setActiveTab('tests');
        return;
      }
      const expRes = validateJsonString(tc.expectedJson);
      if (!expRes.ok) {
        showToast(
          'error',
          `Test case "${tc.name || i + 1}" has invalid Expected JSON: ${expRes.error}`,
        );
        setActiveTab('tests');
        return;
      }
      parsedTestCases.push({
        id: tc.id || `tc-${i + 1}`,
        name: tc.name.trim() || `Test Case ${i + 1}`,
        input: inRes.value as Record<string, unknown>,
        expected: expRes.value,
        isHidden: tc.isHidden,
      });
    }

    const baseOrig = draft.originalQuestion;
    const finalSlug = slugify(draft.slug || trimmedTitle) || draft.id;
    const finalId = isNewMode ? finalSlug || draft.id : draft.id;

    const existingExtraSolutions = baseOrig?.solutions.slice(1) ?? [];
    const primarySolution = {
      name: draft.solutionName.trim() || 'Optimal Approach',
      timeComplexity:
        draft.solutionTime.trim() || draft.optimalTime.trim() || 'O(n)',
      spaceComplexity:
        draft.solutionSpace.trim() || draft.optimalSpace.trim() || 'O(1)',
      explanation: draft.solutionExplanation.trim(),
      code: {
        ...(baseOrig?.solutions[0]?.code ?? {}),
        javascript: draft.solutionJs,
        typescript: draft.solutionTs,
        python: draft.solutionPy,
      },
    };

    const questionToSave: Question = {
      id: finalId,
      slug: finalSlug,
      title: trimmedTitle,
      difficulty: draft.difficulty,
      category: draft.category,
      functionName: trimmedFn,
      parameterNames,
      prompt: draft.prompt,
      sampleInput: draft.sampleInput,
      sampleOutput: draft.sampleOutput,
      constraints: draft.constraints.map((c) => c.trim()).filter(Boolean),
      hints: draft.hints.map((h) => h.trim()).filter(Boolean),
      optimalComplexity: {
        time: draft.optimalTime.trim() || 'O(n)',
        space: draft.optimalSpace.trim() || 'O(1)',
        notes: draft.optimalNotes.trim() || undefined,
      },
      starterCode: {
        ...(baseOrig?.starterCode ?? {}),
        javascript: draft.starterJs,
        typescript: draft.starterTs,
        python: draft.starterPy,
      },
      solutions: [primarySolution, ...existingExtraSolutions],
      walkthrough: baseOrig?.walkthrough ?? {
        conceptualOverview: [
          draft.solutionExplanation ||
            'Break the problem down into clear sub-steps.',
        ],
        codeWalkthrough: [
          'Review the reference solution and trace edge cases carefully.',
        ],
        keyTakeaways: [
          'Verify time and space complexity against constraints.',
        ],
      },
      testCases: parsedTestCases,
      orderComparator: draft.orderComparator,
      isCustom: isNewMode ? true : draft.isCustom,
    };

    try {
      setSaving(true);
      await onSaveQuestion(questionToSave, isNewMode);
      setIsNewMode(false);
      setDraft(questionToDraft(questionToSave));
      showToast('success', `Saved "${questionToSave.title}" successfully.`);
    } catch (err) {
      showToast(
        'error',
        `Save failed: ${err instanceof Error ? err.message : 'Unknown error'}`,
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    try {
      await onDeleteQuestion(draft.id);
      setConfirmDelete(false);
      const remaining = questions.filter((q) => q.id !== draft.id);
      if (remaining.length > 0) {
        setIsNewMode(false);
        setDraft(questionToDraft(remaining[0]));
      } else {
        handleCreateNew();
      }
      showToast('success', 'Custom question deleted.');
    } catch (err) {
      showToast(
        'error',
        `Delete failed: ${err instanceof Error ? err.message : 'Unknown error'}`,
      );
    }
  };

  const updateListItem = (
    field: 'constraints' | 'hints',
    idx: number,
    value: string,
  ) => {
    setDraft((prev) => {
      const next = [...prev[field]];
      next[idx] = value;
      return { ...prev, [field]: next };
    });
  };

  const addListItem = (field: 'constraints' | 'hints') => {
    setDraft((prev) => ({ ...prev, [field]: [...prev[field], ''] }));
  };

  const removeListItem = (field: 'constraints' | 'hints', idx: number) => {
    setDraft((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== idx),
    }));
  };

  const addTestCase = () => {
    const paramNames = draft.parameterNamesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const skeletonInput: Record<string, unknown> = {};
    for (const p of paramNames) skeletonInput[p] = null;

    setDraft((prev) => ({
      ...prev,
      testCases: [
        ...prev.testCases,
        {
          id: `tc-${Date.now().toString(36).slice(-4)}`,
          name: `Test Case ${prev.testCases.length + 1}`,
          inputJson: JSON.stringify(skeletonInput, null, 2),
          expectedJson: 'null',
          isHidden: false,
        },
      ],
    }));
  };

  const updateTestCase = (
    idx: number,
    patch: Partial<EditableTestCase>,
  ) => {
    setDraft((prev) => ({
      ...prev,
      testCases: prev.testCases.map((tc, i) =>
        i === idx ? { ...tc, ...patch } : tc,
      ),
    }));
  };

  const removeTestCase = (idx: number) => {
    setDraft((prev) => ({
      ...prev,
      testCases: prev.testCases.filter((_, i) => i !== idx),
    }));
  };

  const currentStarterCode =
    editorLang === 'javascript'
      ? draft.starterJs
      : editorLang === 'typescript'
        ? draft.starterTs
        : draft.starterPy;

  const setCurrentStarterCode = (val: string) => {
    setDraft((prev) => ({
      ...prev,
      ...(editorLang === 'javascript'
        ? { starterJs: val }
        : editorLang === 'typescript'
          ? { starterTs: val }
          : { starterPy: val }),
    }));
  };

  const currentSolutionCode =
    editorLang === 'javascript'
      ? draft.solutionJs
      : editorLang === 'typescript'
        ? draft.solutionTs
        : draft.solutionPy;

  const setCurrentSolutionCode = (val: string) => {
    setDraft((prev) => ({
      ...prev,
      ...(editorLang === 'javascript'
        ? { solutionJs: val }
        : editorLang === 'typescript'
          ? { solutionTs: val }
          : { solutionPy: val }),
    }));
  };

  const inputClass =
    'w-full px-3 py-2 rounded-md bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors';
  const inputMonoClass =
    'w-full px-3 py-2 rounded-md bg-white border border-slate-300 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors';
  const selectClass =
    'w-full px-3 py-2 rounded-md bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors';
  const codeTextareaClass =
    'w-full px-3.5 py-2.5 rounded-md bg-slate-50 border border-slate-300 text-xs sm:text-[13px] font-mono text-slate-800 leading-relaxed placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors';

  const getDifficultyDot = (diff: Difficulty): string => {
    switch (diff) {
      case 'Easy':
        return 'bg-emerald-600';
      case 'Medium':
        return 'bg-blue-600';
      case 'Hard':
        return 'bg-amber-600';
      case 'Very Hard':
        return 'bg-rose-600';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
      <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-6 items-start">
        {/* Left Sidebar: Existing Questions & Import/Export */}
        <aside className="lg:sticky lg:top-20 af-card rounded-lg p-4 space-y-4">
          <div className="space-y-2">
            <button
              type="button"
              onClick={handleCreateNew}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-md text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Question</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportJson}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-slate-500" />
                <span>Import JSON</span>
              </button>
              <button
                type="button"
                onClick={handleExportAll}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Export All</span>
              </button>
            </div>
          </div>

          {/* Search & Source Filter */}
          <div className="space-y-2.5 pt-3 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Question Bank
              </span>
              <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                {filteredQuestions.length} / {questions.length}
              </span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter questions..."
                className="w-full pl-8 pr-3 py-1.5 rounded-md bg-white border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
              />
            </div>

            <div className="grid grid-cols-3 gap-1 p-0.5 rounded-md bg-slate-100 border border-slate-200 text-[11px] font-medium">
              {(['all', 'custom', 'builtin'] as SourceFilter[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setSourceFilter(f)}
                  className={`py-1 rounded capitalize transition-colors cursor-pointer ${
                    sourceFilter === f
                      ? 'bg-white text-slate-900 shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {f === 'builtin' ? 'Built-in' : f}
                </button>
              ))}
            </div>
          </div>

          {/* Question List */}
          <div className="max-h-[calc(100vh-24rem)] overflow-y-auto space-y-1 pr-1">
            {filteredQuestions.map((q) => {
              const isSelected = !isNewMode && draft.id === q.id;
              return (
                <div
                  key={q.id}
                  className={`relative group rounded-md pl-3 pr-2 py-2 border transition-colors ${
                    isSelected
                      ? 'bg-blue-50 border-blue-200'
                      : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-200'
                  }`}
                >
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-blue-700"
                    />
                  )}

                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectExisting(q)}
                      className="text-left flex-1 min-w-0 cursor-pointer"
                    >
                      <div
                        className={`text-xs font-semibold truncate ${
                          isSelected ? 'text-blue-900' : 'text-slate-900'
                        }`}
                      >
                        {q.title}
                      </div>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${getDifficultyDot(
                            q.difficulty,
                          )}`}
                        />
                        <span className="text-[10px] text-slate-600 shrink-0">
                          {q.difficulty}
                        </span>
                        <span className="text-slate-300">/</span>
                        <span className="text-[10px] text-slate-500 truncate">
                          {q.category}
                        </span>
                        {q.isCustom ? (
                          <span className="inline-flex items-center text-[9px] font-semibold px-1.5 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 shrink-0">
                            Custom
                          </span>
                        ) : (
                          <span className="text-[9px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
                            Built-in
                          </span>
                        )}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDuplicate(q)}
                      title="Duplicate to Customize"
                      className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors shrink-0 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
            {filteredQuestions.length === 0 && (
              <p className="text-xs text-slate-500 text-center py-8">
                No matching questions.
              </p>
            )}
          </div>
        </aside>

        {/* Right Form Editor */}
        <section className="af-card rounded-lg overflow-hidden">
          {/* Top Action Bar */}
          <div className="bg-slate-50 border-b border-slate-200 px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight truncate">
                  {isNewMode
                    ? 'New Custom Question'
                    : draft.title || 'Edit Question'}
                </h1>
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                    isNewMode || draft.isCustom
                      ? 'bg-blue-50 text-blue-800 border-blue-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {isNewMode
                    ? 'Draft'
                    : draft.isCustom
                      ? 'Custom'
                      : 'Built-in Override'}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Customize problem prompts, multi-language templates, reference
                solutions, and executable JSON test cases.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {!isNewMode && (
                <button
                  type="button"
                  onClick={() => onOpenInWorkspace(draft.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 transition-colors cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                  <span>Open in Workspace</span>
                </button>
              )}

              {!isNewMode && draft.isCustom && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                    confirmDelete
                      ? 'bg-rose-600 text-white border-rose-600 hover:bg-rose-700'
                      : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{confirmDelete ? 'Confirm Delete?' : 'Delete'}</span>
                </button>
              )}

              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save Question'}</span>
              </button>
            </div>
          </div>

          {/* Feedback Banner */}
          {feedback && (
            <div
              className={`px-5 sm:px-6 py-2.5 text-xs font-medium flex items-center gap-2 border-b ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}
            >
              {feedback.type === 'success' ? (
                <Check className="w-4 h-4 shrink-0 text-emerald-700" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-700" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          {/* Editor Sub-Tabs */}
          <div className="flex items-center gap-1 px-5 sm:px-6 pt-2 border-b border-slate-200 bg-white overflow-x-auto no-scrollbar">
            {[
              {
                id: 'details' as StudioTab,
                label: 'Details & Prompt',
                icon: FileText,
              },
              {
                id: 'code' as StudioTab,
                label: 'Starter & Solution Code',
                icon: Code2,
              },
              {
                id: 'tests' as StudioTab,
                label: `Test Cases (${draft.testCases.length})`,
                icon: FlaskConical,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    active
                      ? 'border-blue-700 text-blue-700'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 ${
                      active ? 'text-blue-700' : 'text-slate-400'
                    }`}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Body */}
          <div className="p-5 sm:p-6 space-y-6 bg-white">
            {activeTab === 'details' && (
              <div className="space-y-6">
                {/* Section 1: Metadata & Signature */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Identity & Signature
                    </h2>
                    <div className="flex-1 h-px bg-slate-200" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-slate-700">
                        Question Title *
                      </span>
                      <input
                        type="text"
                        value={draft.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDraft((prev) => ({
                            ...prev,
                            title: val,
                            slug: isNewMode ? slugify(val) : prev.slug,
                          }));
                        }}
                        placeholder="e.g., Two Number Sum"
                        className={inputClass}
                      />
                    </label>

                    <div className="grid grid-cols-2 gap-3">
                      <label className="block space-y-1.5">
                        <span className="text-xs font-semibold text-slate-700">
                          Difficulty
                        </span>
                        <select
                          value={draft.difficulty}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              difficulty: e.target.value as Difficulty,
                            }))
                          }
                          className={selectClass}
                        >
                          {ALL_DIFFICULTIES.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block space-y-1.5">
                        <span className="text-xs font-semibold text-slate-700">
                          Category
                        </span>
                        <select
                          value={draft.category}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              category: e.target.value as Category,
                            }))
                          }
                          className={selectClass}
                        >
                          {ALL_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-slate-700">
                        Function Name *
                      </span>
                      <input
                        type="text"
                        value={draft.functionName}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            functionName: e.target.value,
                          }))
                        }
                        placeholder="twoNumberSum"
                        className={inputMonoClass}
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-slate-700">
                        Parameter Names (comma-separated)
                      </span>
                      <input
                        type="text"
                        value={draft.parameterNamesText}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            parameterNamesText: e.target.value,
                          }))
                        }
                        placeholder="array, targetSum"
                        className={inputMonoClass}
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-slate-700">
                        Output Comparison Mode
                      </span>
                      <select
                        value={draft.orderComparator}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            orderComparator: e.target
                              .value as QuestionDraft['orderComparator'],
                          }))
                        }
                        className={selectClass}
                      >
                        <option value="exact">Exact Match</option>
                        <option value="unordered_array">Unordered Array</option>
                        <option value="unordered_nested_array">
                          Unordered Nested Array
                        </option>
                      </select>
                    </label>
                  </div>
                </div>

                {/* Section 2: Prompt & Samples */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Prompt & Sample I/O
                    </h2>
                    <div className="flex-1 h-px bg-slate-200" />
                  </div>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-slate-700">
                      Problem Statement / Prompt
                    </span>
                    <textarea
                      rows={5}
                      value={draft.prompt}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          prompt: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-md bg-white border border-slate-300 text-sm text-slate-900 leading-relaxed focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
                    />
                  </label>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-slate-700">
                        Sample Input
                      </span>
                      <textarea
                        rows={3}
                        value={draft.sampleInput}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            sampleInput: e.target.value,
                          }))
                        }
                        className={codeTextareaClass}
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-slate-700">
                        Sample Output
                      </span>
                      <textarea
                        rows={3}
                        value={draft.sampleOutput}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            sampleOutput: e.target.value,
                          }))
                        }
                        className={codeTextareaClass}
                      />
                    </label>
                  </div>
                </div>

                {/* Section 3: Optimal Complexity */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Optimal Complexity Targets
                    </h2>
                    <div className="flex-1 h-px bg-slate-200" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-slate-700">
                        Optimal Time Complexity
                      </span>
                      <input
                        type="text"
                        value={draft.optimalTime}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            optimalTime: e.target.value,
                          }))
                        }
                        placeholder="O(n)"
                        className={inputMonoClass}
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-slate-700">
                        Optimal Space Complexity
                      </span>
                      <input
                        type="text"
                        value={draft.optimalSpace}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            optimalSpace: e.target.value,
                          }))
                        }
                        placeholder="O(n)"
                        className={inputMonoClass}
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-slate-700">
                        Complexity Notes
                      </span>
                      <input
                        type="text"
                        value={draft.optimalNotes}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            optimalNotes: e.target.value,
                          }))
                        }
                        placeholder="Where n is the input length"
                        className={inputClass}
                      />
                    </label>
                  </div>
                </div>

                {/* Section 4: Constraints & Progressive Hints */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Constraints & Progressive Hints
                    </h2>
                    <div className="flex-1 h-px bg-slate-200" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2.5 bg-slate-50 border border-slate-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-800">
                          Constraints
                        </span>
                        <button
                          type="button"
                          onClick={() => addListItem('constraints')}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-blue-700 bg-white hover:bg-blue-50 border border-blue-200 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                      </div>
                      <div className="space-y-2">
                        {draft.constraints.map((c, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={c}
                              onChange={(e) =>
                                updateListItem(
                                  'constraints',
                                  idx,
                                  e.target.value,
                                )
                              }
                              placeholder={`Constraint ${idx + 1}`}
                              className="flex-1 px-2.5 py-1.5 rounded-md bg-white border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
                            />
                            <button
                              type="button"
                              onClick={() => removeListItem('constraints', idx)}
                              aria-label="Remove constraint"
                              className="p-1.5 rounded text-slate-400 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2.5 bg-slate-50 border border-slate-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-800">
                          Progressive Hints
                        </span>
                        <button
                          type="button"
                          onClick={() => addListItem('hints')}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-blue-700 bg-white hover:bg-blue-50 border border-blue-200 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                      </div>
                      <div className="space-y-2">
                        {draft.hints.map((h, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={h}
                              onChange={(e) =>
                                updateListItem('hints', idx, e.target.value)
                              }
                              placeholder={`Hint ${idx + 1}`}
                              className="flex-1 px-2.5 py-1.5 rounded-md bg-white border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
                            />
                            <button
                              type="button"
                              onClick={() => removeListItem('hints', idx)}
                              aria-label="Remove hint"
                              className="p-1.5 rounded text-slate-400 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'code' && (
              <div className="space-y-6">
                {/* Language Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-1 p-0.5 rounded-md bg-slate-100 border border-slate-200">
                    {(
                      [
                        { id: 'javascript', label: 'JavaScript' },
                        { id: 'typescript', label: 'TypeScript' },
                        { id: 'python', label: 'Python' },
                      ] as { id: EditorLang; label: string }[]
                    ).map((lang) => (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() => setEditorLang(lang.id)}
                        className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer ${
                          editorLang === lang.id
                            ? 'bg-white text-slate-900 shadow-xs font-semibold'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>

                  <span className="text-xs text-slate-600">
                    Function signature must match{' '}
                    <code className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-blue-800 font-mono">
                      {draft.functionName || 'functionName'}
                    </code>
                  </span>
                </div>

                {/* Starter Code */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Starter Template ({editorLang})
                    </h2>
                    <div className="flex-1 h-px bg-slate-200" />
                  </div>
                  <textarea
                    rows={8}
                    spellCheck={false}
                    value={currentStarterCode}
                    onChange={(e) => setCurrentStarterCode(e.target.value)}
                    className={codeTextareaClass}
                  />
                </div>

                {/* Reference Solution Metadata & Code */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Reference Solution ({editorLang})
                    </h2>
                    <div className="flex-1 h-px bg-slate-200" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-slate-700">
                        Solution Approach Name
                      </span>
                      <input
                        type="text"
                        value={draft.solutionName}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            solutionName: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 rounded-md bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-slate-700">
                        Solution Time
                      </span>
                      <input
                        type="text"
                        value={draft.solutionTime}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            solutionTime: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 rounded-md bg-white border border-slate-300 text-xs font-mono text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-slate-700">
                        Solution Space
                      </span>
                      <input
                        type="text"
                        value={draft.solutionSpace}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            solutionSpace: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 rounded-md bg-white border border-slate-300 text-xs font-mono text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
                      />
                    </label>
                  </div>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-slate-700">
                      Solution Explanation
                    </span>
                    <textarea
                      rows={3}
                      value={draft.solutionExplanation}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          solutionExplanation: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-md bg-white border border-slate-300 text-xs text-slate-900 leading-relaxed focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-slate-700">
                      Solution Implementation ({editorLang})
                    </span>
                    <textarea
                      rows={10}
                      spellCheck={false}
                      value={currentSolutionCode}
                      onChange={(e) => setCurrentSolutionCode(e.target.value)}
                      className={codeTextareaClass}
                    />
                  </label>
                </div>
              </div>
            )}

            {activeTab === 'tests' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                  <p className="text-xs text-slate-600">
                    Each test case input must be a JSON object whose keys match{' '}
                    <code className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-blue-800">
                      {draft.parameterNamesText || 'parameterNames'}
                    </code>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={addTestCase}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Test Case</span>
                  </button>
                </div>

                {draft.testCases.length === 0 ? (
                  <div className="bg-slate-50 border border-dashed border-slate-300 rounded-lg p-10 text-center text-xs text-slate-600">
                    No test cases yet. Click &ldquo;Add Test Case&rdquo; to add
                    executable tests.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {draft.testCases.map((tc, idx) => {
                      const inCheck = validateJsonString(tc.inputJson);
                      const expCheck = validateJsonString(tc.expectedJson);
                      return (
                        <div
                          key={tc.id}
                          className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
                              <span className="w-6 h-6 rounded bg-blue-50 border border-blue-200 text-[11px] font-mono font-semibold text-blue-800 tabular-nums flex items-center justify-center shrink-0">
                                {idx + 1}
                              </span>
                              <input
                                type="text"
                                value={tc.name}
                                onChange={(e) =>
                                  updateTestCase(idx, { name: e.target.value })
                                }
                                placeholder={`Test Case ${idx + 1}`}
                                className="flex-1 px-2.5 py-1.5 rounded-md bg-white border border-slate-300 text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
                              />
                            </div>

                            <div className="flex items-center gap-3">
                              <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
                                <input
                                  type="checkbox"
                                  checked={tc.isHidden}
                                  onChange={(e) =>
                                    updateTestCase(idx, {
                                      isHidden: e.target.checked,
                                    })
                                  }
                                  className="rounded border-slate-300 accent-blue-700"
                                />
                                <span>Hidden Test</span>
                              </label>

                              <button
                                type="button"
                                onClick={() => removeTestCase(idx)}
                                className="p-1.5 rounded text-slate-400 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                                aria-label="Remove test case"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                  Input (JSON Object)
                                </span>
                                {!inCheck.ok && (
                                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200">
                                    Invalid JSON
                                  </span>
                                )}
                              </div>
                              <textarea
                                rows={4}
                                spellCheck={false}
                                value={tc.inputJson}
                                onChange={(e) =>
                                  updateTestCase(idx, {
                                    inputJson: e.target.value,
                                  })
                                }
                                className={`w-full px-3 py-2 rounded-md bg-white border text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 transition-colors ${
                                  inCheck.ok
                                    ? 'border-slate-300 focus:border-blue-600 focus:ring-blue-600/15'
                                    : 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                                }`}
                              />
                            </div>

                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                  Expected Output (JSON)
                                </span>
                                {!expCheck.ok && (
                                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200">
                                    Invalid JSON
                                  </span>
                                )}
                              </div>
                              <textarea
                                rows={4}
                                spellCheck={false}
                                value={tc.expectedJson}
                                onChange={(e) =>
                                  updateTestCase(idx, {
                                    expectedJson: e.target.value,
                                  })
                                }
                                className={`w-full px-3 py-2 rounded-md bg-white border text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 transition-colors ${
                                  expCheck.ok
                                    ? 'border-slate-300 focus:border-blue-600 focus:ring-blue-600/15'
                                    : 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                                }`}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default QuestionStudio;
