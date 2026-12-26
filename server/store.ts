import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Question, UserState } from '../src/shared/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DATA_DIR = path.resolve(__dirname, '..', 'data');
export const USER_STATE_PATH = path.join(DATA_DIR, 'user-state.json');
export const CUSTOM_QUESTIONS_PATH = path.join(DATA_DIR, 'custom-questions.json');

export const DEFAULT_USER_STATE: UserState = {
  progress: {},
  preferredLanguage: 'javascript',
  assessmentAttempts: [],
  editorFontSize: 14,
  layoutMode: 'quad',
};

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
  await ensureDataDir();
  const tempPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
  await fs.rename(tempPath, filePath);
}

function normalizeUserState(raw: unknown): UserState {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_USER_STATE, progress: {}, assessmentAttempts: [] };
  }
  const obj = raw as Partial<UserState>;
  return {
    progress:
      obj.progress && typeof obj.progress === 'object' && !Array.isArray(obj.progress)
        ? obj.progress
        : {},
    preferredLanguage: obj.preferredLanguage ?? DEFAULT_USER_STATE.preferredLanguage,
    assessmentAttempts: Array.isArray(obj.assessmentAttempts)
      ? obj.assessmentAttempts
      : [],
    editorFontSize:
      typeof obj.editorFontSize === 'number' && Number.isFinite(obj.editorFontSize)
        ? obj.editorFontSize
        : DEFAULT_USER_STATE.editorFontSize,
    layoutMode:
      obj.layoutMode === 'split' || obj.layoutMode === 'quad'
        ? obj.layoutMode
        : DEFAULT_USER_STATE.layoutMode,
  };
}

export async function readUserState(): Promise<UserState> {
  await ensureDataDir();
  try {
    const content = await fs.readFile(USER_STATE_PATH, 'utf8');
    const parsed: unknown = JSON.parse(content);
    return normalizeUserState(parsed);
  } catch (err: unknown) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === 'ENOENT') {
      const initial = normalizeUserState(DEFAULT_USER_STATE);
      await writeJsonAtomic(USER_STATE_PATH, initial);
      return initial;
    }
    return normalizeUserState(DEFAULT_USER_STATE);
  }
}

export async function writeUserState(state: Partial<UserState>): Promise<UserState> {
  const current = await readUserState();
  const merged = normalizeUserState({
    ...current,
    ...state,
    progress: state.progress !== undefined ? state.progress : current.progress,
    assessmentAttempts:
      state.assessmentAttempts !== undefined
        ? state.assessmentAttempts
        : current.assessmentAttempts,
  });
  await writeJsonAtomic(USER_STATE_PATH, merged);
  return merged;
}

export async function readCustomQuestions(): Promise<Question[]> {
  await ensureDataDir();
  try {
    const content = await fs.readFile(CUSTOM_QUESTIONS_PATH, 'utf8');
    const parsed: unknown = JSON.parse(content);
    return Array.isArray(parsed) ? (parsed as Question[]) : [];
  } catch (err: unknown) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === 'ENOENT') {
      await writeJsonAtomic(CUSTOM_QUESTIONS_PATH, []);
      return [];
    }
    return [];
  }
}

export async function writeCustomQuestions(questions: Question[]): Promise<void> {
  await writeJsonAtomic(CUSTOM_QUESTIONS_PATH, questions);
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function createCustomQuestion(input: Question): Promise<Question> {
  const questions = await readCustomQuestions();
  const baseSlug = slugify(input.slug || input.title || 'custom-question') || 'custom-question';
  const id = input.id?.trim() || `custom-${baseSlug}-${Date.now()}`;
  const slug = input.slug?.trim() || baseSlug;

  const question: Question = {
    ...input,
    id,
    slug,
    isCustom: true,
  };

  const existingIndex = questions.findIndex((q) => q.id === id);
  if (existingIndex >= 0) {
    questions[existingIndex] = question;
  } else {
    questions.push(question);
  }

  await writeCustomQuestions(questions);
  return question;
}

export async function upsertQuestionOverride(
  id: string,
  updated: Question,
): Promise<Question> {
  const questions = await readCustomQuestions();
  const saved: Question = {
    ...updated,
    id,
    slug: updated.slug?.trim() || slugify(updated.title || id) || id,
  };

  const existingIndex = questions.findIndex((q) => q.id === id);
  if (existingIndex >= 0) {
    questions[existingIndex] = saved;
  } else {
    questions.push(saved);
  }

  await writeCustomQuestions(questions);
  return saved;
}

export async function deleteCustomQuestion(id: string): Promise<boolean> {
  const questions = await readCustomQuestions();
  const next = questions.filter((q) => q.id !== id);
  if (next.length === questions.length) {
    return false;
  }
  await writeCustomQuestions(next);
  return true;
}
