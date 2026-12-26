export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Very Hard';

export type Category =
  | 'Arrays'
  | 'Strings'
  | 'Linked Lists'
  | 'Binary Trees'
  | 'Binary Search Trees'
  | 'Graphs'
  | 'Dynamic Programming'
  | 'Stacks'
  | 'Heaps'
  | 'Sorting'
  | 'Searching'
  | 'Recursion'
  | 'Greedy Algorithms'
  | 'Tries'
  | 'Famous Algorithms';

export type LanguageId =
  | 'javascript'
  | 'typescript'
  | 'python'
  | 'go'
  | 'java'
  | 'cpp';

export interface TestCase {
  id: string;
  name: string;
  input: Record<string, unknown>;
  expected: unknown;
  isHidden?: boolean;
}

export interface SolutionApproach {
  name: string;
  timeComplexity: string;
  spaceComplexity: string;
  explanation: string;
  code: Partial<Record<LanguageId, string>>;
}

export interface WalkthroughSection {
  conceptualOverview: string[];
  codeWalkthrough: string[];
  keyTakeaways: string[];
  videoUrl?: string;
}

export interface Question {
  id: string;
  slug: string;
  title: string;
  difficulty: Difficulty;
  category: Category;
  functionName: string;
  parameterNames: string[];
  prompt: string;
  sampleInput: string;
  sampleOutput: string;
  constraints: string[];
  hints: string[];
  optimalComplexity: {
    time: string;
    space: string;
    notes?: string;
  };
  starterCode: Partial<Record<LanguageId, string>>;
  solutions: SolutionApproach[];
  walkthrough: WalkthroughSection;
  testCases: TestCase[];
  orderComparator?: 'exact' | 'unordered_array' | 'unordered_nested_array';
  isCustom?: boolean;
}

export interface TestExecutionResult {
  testId: string;
  name: string;
  passed: boolean;
  input: Record<string, unknown>;
  expected: unknown;
  actual: unknown;
  logs: string[];
  error?: string;
  durationMs: number;
  isHidden?: boolean;
}

export interface RunCodeRequest {
  questionId: string;
  language: LanguageId;
  code: string;
  mode: 'run' | 'submit';
  customTests?: TestCase[];
}

export interface RunCodeResponse {
  passedAll: boolean;
  passedCount: number;
  totalCount: number;
  totalDurationMs: number;
  results: TestExecutionResult[];
  compileError?: string;
  rawOutput: string;
}

export type QuestionStatus = 'unsolved' | 'in_progress' | 'completed';

export interface QuestionProgress {
  status: QuestionStatus;
  savedCode: Partial<Record<LanguageId, string>>;
  scratchpad: string;
  lastLanguage: LanguageId;
  completedAt?: string;
  attempts: number;
}

export interface Assessment {
  id: string;
  title: string;
  subtitle: string;
  durationMinutes: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Onsite Simulation';
  questionIds: string[];
  description: string;
}

export interface AssessmentAttempt {
  assessmentId: string;
  startedAt: string;
  completedAt?: string;
  passedQuestionIds: string[];
  scorePercent: number;
}

export interface CrashCourseLesson {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  durationLabel: string;
  category: string;
  summary: string;
  sections: {
    heading: string;
    body: string;
    code?: {
      language: string;
      snippet: string;
    };
  }[];
  complexityTable?: {
    operation: string;
    average: string;
    worst: string;
  }[];
  keyTakeaways: string[];
}

export interface UserState {
  progress: Record<string, QuestionProgress>;
  preferredLanguage: LanguageId;
  assessmentAttempts: AssessmentAttempt[];
  editorFontSize: number;
  layoutMode: 'quad' | 'split';
}
