import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_USER_STATE,
  deleteCustomQuestion,
  fetchQuestions,
  fetchUserState,
  runCode,
  saveCustomQuestion,
  saveUserState,
  updateQuestion,
} from '../src/lib/api';
import { BUILTIN_QUESTIONS } from '../src/data/questions';
import type { Question } from '../src/shared/types';

const sampleCustom: Question = {
  ...BUILTIN_QUESTIONS[0],
  id: 'custom-test-1',
  slug: 'custom-test-1',
  title: 'Custom Test Question',
  isCustom: true,
};

describe('src/lib/api', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('fetches questions from local backend and falls back to builtin + custom on failure', async () => {
    const mockFetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => [sampleCustom],
    });
    vi.stubGlobal('fetch', mockFetch);

    const fromApi = await fetchQuestions();
    expect(fromApi).toEqual([sampleCustom]);

    // Failure fallback
    vi.stubGlobal('fetch', vi.fn().mockRejectedValueOnce(new Error('offline')));
    const fallback = await fetchQuestions();
    expect(fallback.length).toBeGreaterThanOrEqual(BUILTIN_QUESTIONS.length);
  });

  it('saves, updates, and deletes custom questions with API and localStorage fallback', async () => {
    // Success path
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => sampleCustom,
      }),
    );
    const saved = await saveCustomQuestion(sampleCustom);
    expect(saved.id).toBe('custom-test-1');

    const updated = await updateQuestion('custom-test-1', {
      ...sampleCustom,
      title: 'Updated',
    });
    expect(updated.id).toBe('custom-test-1');

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, status: 204 }),
    );
    await deleteCustomQuestion('custom-test-1');

    // Offline fallback path
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network')));
    const offlineSaved = await saveCustomQuestion(sampleCustom);
    expect(offlineSaved.isCustom).toBe(true);
    const offlineUpdated = await updateQuestion('custom-test-1', {
      ...sampleCustom,
      title: 'Offline Edited',
    });
    expect(offlineUpdated.title).toBe('Offline Edited');
    await deleteCustomQuestion('custom-test-1');
  });

  it('fetches and saves user state with API and localStorage fallback', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ ...DEFAULT_USER_STATE, editorFontSize: 16 }),
      }),
    );
    const fetched = await fetchUserState();
    expect(fetched.editorFontSize).toBe(16);

    const saved = await saveUserState({ ...DEFAULT_USER_STATE, layoutMode: 'split' });
    expect(saved).toBeDefined();

    // Error status triggers fallback
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        text: async () => 'Server Error',
      }),
    );
    const fallbackState = await fetchUserState();
    expect(fallbackState.editorFontSize).toBeDefined();
    const offlineSaved = await saveUserState({ ...DEFAULT_USER_STATE, editorFontSize: 18 });
    expect(offlineSaved.editorFontSize).toBe(18);
  });

  it('runs code via API when available and handles missing question fallback', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          passedAll: true,
          passedCount: 1,
          totalCount: 1,
          totalDurationMs: 2,
          results: [],
          rawOutput: 'ok',
        }),
      }),
    );

    const apiRes = await runCode({
      questionId: BUILTIN_QUESTIONS[0].id,
      language: 'javascript',
      code: '',
      mode: 'run',
    });
    expect(apiRes.passedAll).toBe(true);

    // Fallback with missing question id
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const missing = await runCode({
      questionId: 'does-not-exist',
      language: 'javascript',
      code: '',
      mode: 'run',
    });
    expect(missing.passedAll).toBe(false);
    expect(missing.compileError).toContain('was not found');
  });
});
