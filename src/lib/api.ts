import type {
  Question,
  RunCodeRequest,
  RunCodeResponse,
  UserState,
} from '../shared/types';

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

export async function fetchQuestions(): Promise<Question[]> {
  try {
    const questions = await apiFetch<Question[]>('/api/questions');
    writeLocalStorage(STORAGE_KEYS.QUESTIONS_CACHE, questions);
    return questions;
  } catch {
    const cached = readLocalStorage<Question[]>(STORAGE_KEYS.QUESTIONS_CACHE, []);
    const custom = readLocalStorage<Question[]>(STORAGE_KEYS.CUSTOM_QUESTIONS, []);
    return mergeQuestionsById(cached, custom);
  }
}

export async function saveCustomQuestion(q: Question): Promise<Question> {
  const payload: Question = { ...q, isCustom: true };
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
    const custom = readLocalStorage<Question[]>(STORAGE_KEYS.CUSTOM_QUESTIONS, []);
    const updatedCustom = mergeQuestionsById(custom, [payload]);
    writeLocalStorage(STORAGE_KEYS.CUSTOM_QUESTIONS, updatedCustom);

    const cached = readLocalStorage<Question[]>(STORAGE_KEYS.QUESTIONS_CACHE, []);
    writeLocalStorage(
      STORAGE_KEYS.QUESTIONS_CACHE,
      mergeQuestionsById(cached, [payload]),
    );
    return payload;
  }
}

export async function updateQuestion(id: string, q: Question): Promise<Question> {
  const payload: Question = { ...q, id };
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
    const custom = readLocalStorage<Question[]>(STORAGE_KEYS.CUSTOM_QUESTIONS, []);
    writeLocalStorage(
      STORAGE_KEYS.CUSTOM_QUESTIONS,
      mergeQuestionsById(custom, [payload]),
    );

    const cached = readLocalStorage<Question[]>(STORAGE_KEYS.QUESTIONS_CACHE, []);
    writeLocalStorage(
      STORAGE_KEYS.QUESTIONS_CACHE,
      mergeQuestionsById(cached, [payload]),
    );
    return payload;
  }
}

export async function deleteCustomQuestion(id: string): Promise<void> {
  try {
    await apiFetch<void>(`/api/questions/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  } catch {
    // Fallback to local cleanup below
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
}

export async function saveUserState(state: UserState): Promise<UserState> {
  writeLocalStorage(STORAGE_KEYS.USER_STATE, state);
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

export async function runCode(req: RunCodeRequest): Promise<RunCodeResponse> {
  try {
    return await apiFetch<RunCodeResponse>('/api/run', {
      method: 'POST',
      body: JSON.stringify(req),
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : 'Unable to reach the code execution server.';
    return {
      passedAll: false,
      passedCount: 0,
      totalCount: 0,
      totalDurationMs: 0,
      results: [],
      compileError: `Execution backend unreachable: ${message}`,
      rawOutput: `Error: ${message}\nMake sure the AlgoForge backend server is running.`,
    };
  }
}
