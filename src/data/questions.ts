import type { Question } from '../shared/types';
import { QUESTIONS_PART_1 } from './questionsPart1';
import { QUESTIONS_PART_2 } from './questionsPart2';

export const BUILTIN_QUESTIONS: Question[] = [
  ...QUESTIONS_PART_1,
  ...QUESTIONS_PART_2,
];

export { QUESTIONS_PART_1, QUESTIONS_PART_2 };
