export type ProductTrackId =
  | 'algorithms'
  | 'systems'
  | 'frontend'
  | 'ml'
  | 'infra'
  | 'blockchain'
  | 'ios';

export interface PlayerChapter {
  id: string;
  title: string;
  durationSec: number;
  summary: string;
  keyPoints: string[];
  codeSnippet?: {
    language: string;
    code: string;
  };
  transcript: string;
}

export interface DiagramNode {
  id: string;
  label: string;
  sublabel?: string;
  x: number;
  y: number;
  kind: 'client' | 'gateway' | 'service' | 'database' | 'cache' | 'queue' | 'cdn';
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
}

export interface ArchitectureDiagram {
  title: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export interface TrackLesson {
  id: string;
  trackId: ProductTrackId;
  moduleGroup: string;
  order: number;
  title: string;
  durationLabel: string;
  summary: string;
  chapters: PlayerChapter[];
  diagram?: ArchitectureDiagram;
  keyTakeaways: string[];
}

export interface DesignCaseStudy {
  id: string;
  trackId: ProductTrackId;
  title: string;
  difficulty: 'Medium' | 'Hard' | 'Very Hard';
  category: string;
  prompt: string;
  clarifyingQuestions: {
    question: string;
    answer: string;
  }[];
  capacityEstimates: string[];
  apiEndpoints: string[];
  dataModel: string[];
  architectureDiagram: ArchitectureDiagram;
  walkthroughChapters: PlayerChapter[];
  tradeoffs: string[];
}

export interface FrontendChallenge {
  id: string;
  title: string;
  category: 'HTML' | 'CSS' | 'JavaScript' | 'DOM Manipulation' | 'React Patterns';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  prompt: string;
  requirements: string[];
  starterHtml: string;
  starterCss: string;
  starterJs: string;
  solutionHtml: string;
  solutionCss: string;
  solutionJs: string;
  walkthroughChapters: PlayerChapter[];
}

export interface GlossaryTerm {
  id: string;
  term: string;
  category: string;
  definition: string;
  example?: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topic: string;
}

export interface TrackCatalog {
  id: ProductTrackId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  lessons: TrackLesson[];
  designQuestions: DesignCaseStudy[];
  frontendChallenges?: FrontendChallenge[];
  glossary: GlossaryTerm[];
  quiz: QuizQuestion[];
}

export interface BehavioralTopic {
  id: string;
  title: string;
  category: string;
  durationLabel: string;
  summary: string;
  frameworkSteps: string[];
  samplePrompts: string[];
  strongSignals: string[];
}

export interface SuiteProgress {
  completedLessonIds: string[];
  completedDesignIds: string[];
  completedFrontendIds: string[];
  designScratchpads: Record<string, string>;
  quizBestScores: Record<string, number>;
}
