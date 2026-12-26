import type {
  Question,
  RunCodeRequest,
  RunCodeResponse,
  UserState,
} from '../shared/types';
import { BUILTIN_QUESTIONS } from '../data/questions';
import { runCodeInBrowser } from './browserRunner';

const STORAGE_KEYS = {
  QUESTIONS_CACHE: 'algoforge_questions_cache_v1',
  CUSTOM_QUESTIONS: 'algoforge_custom_questions_v1',
  USER_STATE: 'algoforge_user_state_v1',
} as const;

export const DEFAULT_USER_STATE: UserState = {
  progress: {},
  preferredLanguage: 'javascript',
  assessmentAttempts: [],
  editorFontSize: 14,
  layoutMode: 'quad',
};

function readLocalStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function mergeQuestionsById(base: Question[], overrides: Question[]): Question[] {
  const map = new Map<string, Question>();
  for (const q of base) {
    map.set(q.id, q);
  }
  for (const q of overrides) {
    map.set(q.id, q);
  }
  return Array.from(map.values());
}

async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `Request failed with status ${res.status}`);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

function isLocalBackend(): boolean {
  return (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1')
  );
}

export async function fetchQuestions(): Promise<Question[]> {
  if (isLocalBackend()) {
    try {
      const questions = await apiFetch<Question[]>('/api/questions');
      writeLocalStorage(STORAGE_KEYS.QUESTIONS_CACHE, questions);
      return questions;
    } catch {
      // Fall through to local built-in + custom merge
    }
  }
  const custom = readLocalStorage<Question[]>(STORAGE_KEYS.CUSTOM_QUESTIONS, []);
  return mergeQuestionsById(BUILTIN_QUESTIONS, custom);
}

export async function saveCustomQuestion(q: Question): Promise<Question> {
  const payload: Question = { ...q, isCustom: true };
  if (isLocalBackend()) {
    try {
      const saved = await apiFetch<Question>('/api/questions', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const cached = readLocalStorage<Question[]>(STORAGE_KEYS.QUESTIONS_CACHE, []);
      writeLocalStorage(
        STORAGE_KEYS.QUESTIONS_CACHE,
        mergeQuestionsById(cached, [saved]),
      );
      return saved;
    } catch {
      // Fall through to localStorage
    }
  }
  const custom = readLocalStorage<Question[]>(STORAGE_KEYS.CUSTOM_QUESTIONS, []);
  writeLocalStorage(
    STORAGE_KEYS.CUSTOM_QUESTIONS,
    mergeQuestionsById(custom, [payload]),
  );
  return payload;
}

export async function updateQuestion(id: string, q: Question): Promise<Question> {
  const payload: Question = { ...q, id };
  if (isLocalBackend()) {
    try {
      const updated = await apiFetch<Question>(
        `/api/questions/${encodeURIComponent(id)}`,
        {
          method: 'PUT',
          body: JSON.stringify(payload),
        },
      );
      const cached = readLocalStorage<Question[]>(STORAGE_KEYS.QUESTIONS_CACHE, []);
      writeLocalStorage(
        STORAGE_KEYS.QUESTIONS_CACHE,
        mergeQuestionsById(cached, [updated]),
      );
      return updated;
    } catch {
      // Fall through to localStorage
    }
  }
  const custom = readLocalStorage<Question[]>(STORAGE_KEYS.CUSTOM_QUESTIONS, []);
  writeLocalStorage(
    STORAGE_KEYS.CUSTOM_QUESTIONS,
    mergeQuestionsById(custom, [payload]),
  );
  return payload;
}

export async function deleteCustomQuestion(id: string): Promise<void> {
  if (isLocalBackend()) {
    try {
      await apiFetch<void>(`/api/questions/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
    } catch {
      // Fallback to local cleanup below
    }
  }

  const custom = readLocalStorage<Question[]>(STORAGE_KEYS.CUSTOM_QUESTIONS, []);
  writeLocalStorage(
    STORAGE_KEYS.CUSTOM_QUESTIONS,
    custom.filter((item) => item.id !== id),
  );

  const cached = readLocalStorage<Question[]>(STORAGE_KEYS.QUESTIONS_CACHE, []);
  writeLocalStorage(
    STORAGE_KEYS.QUESTIONS_CACHE,
    cached.filter((item) => item.id !== id),
  );
}

export async function fetchUserState(): Promise<UserState> {
  if (isLocalBackend()) {
    try {
      const state = await apiFetch<UserState>('/api/state');
      const merged: UserState = {
        ...DEFAULT_USER_STATE,
        ...state,
        progress: state.progress ?? {},
        assessmentAttempts: state.assessmentAttempts ?? [],
      };
      writeLocalStorage(STORAGE_KEYS.USER_STATE, merged);
      return merged;
    } catch {
      // Fall through to localStorage
    }
  }
  const local = readLocalStorage<Partial<UserState>>(
    STORAGE_KEYS.USER_STATE,
    DEFAULT_USER_STATE,
  );
  return {
    ...DEFAULT_USER_STATE,
    ...local,
    progress: local.progress ?? {},
    assessmentAttempts: local.assessmentAttempts ?? [],
  };
}

export async function saveUserState(state: UserState): Promise<UserState> {
  writeLocalStorage(STORAGE_KEYS.USER_STATE, state);
  if (isLocalBackend()) {
    try {
      const saved = await apiFetch<UserState>('/api/state', {
        method: 'PUT',
        body: JSON.stringify(state),
      });
      writeLocalStorage(STORAGE_KEYS.USER_STATE, saved);
      return saved;
    } catch {
      return state;
    }
  }
  return state;
}

export async function runCode(
  req: RunCodeRequest,
  question?: Question,
): Promise<RunCodeResponse> {
  const isLocalHost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1');

  if (isLocalHost) {
    try {
      return await apiFetch<RunCodeResponse>('/api/run', {
        method: 'POST',
        body: JSON.stringify(req),
      });
    } catch {
      // Fall through to browser runner below
    }
  }

  const targetQuestion =
    question ??
    mergeQuestionsById(
      BUILTIN_QUESTIONS,
      readLocalStorage<Question[]>(STORAGE_KEYS.CUSTOM_QUESTIONS, []),
    ).find((q) => q.id === req.questionId);

  if (!targetQuestion) {
    return {
      passedAll: false,
      passedCount: 0,
      totalCount: 0,
      totalDurationMs: 0,
      results: [],
      compileError: `Question "${req.questionId}" was not found.`,
      rawOutput: `Error: Question "${req.questionId}" was not found.`,
    };
  }

  return runCodeInBrowser(req, targetQuestion);
}
