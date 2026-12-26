import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Question } from '../src/shared/types';

let tempDir: string;

describe('server/store', () => {
  beforeAll(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'algoforge-store-test-'));
  });

  afterAll(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  beforeEach(async () => {
    vi.resetModules();
    // Clean files in DATA_DIR before each test
    const store = await import('../server/store');
    await fs.rm(store.USER_STATE_PATH, { force: true });
    await fs.rm(store.CUSTOM_QUESTIONS_PATH, { force: true });
  });

  it('initializes default user state when file is missing and persists updates', async () => {
    const store = await import('../server/store');
    const initial = await store.readUserState();
    expect(initial).toEqual(store.DEFAULT_USER_STATE);

    const updated = await store.writeUserState({
      preferredLanguage: 'python',
      editorFontSize: 16,
      layoutMode: 'split',
      progress: {
        q1: {
          status: 'completed',
          savedCode: { python: 'def f(): return 1' },
          scratchpad: 'notes',
          lastLanguage: 'python',
          attempts: 2,
        },
      },
      assessmentAttempts: [
        {
          assessmentId: 'a1',
          startedAt: '2026-01-01T00:00:00Z',
          completedAt: '2026-01-01T00:30:00Z',
          passedQuestionIds: ['q1'],
          scorePercent: 100,
        },
      ],
    });

    expect(updated.preferredLanguage).toBe('python');
    expect(updated.editorFontSize).toBe(16);
    expect(updated.layoutMode).toBe('split');
    expect(updated.progress.q1.status).toBe('completed');
    expect(updated.assessmentAttempts).toHaveLength(1);

    const reread = await store.readUserState();
    expect(reread).toEqual(updated);
  });

  it('normalizes corrupted or invalid user state gracefully', async () => {
    const store = await import('../server/store');
    await fs.mkdir(store.DATA_DIR, { recursive: true });
    await fs.writeFile(store.USER_STATE_PATH, 'not-valid-json', 'utf8');
    expect(await store.readUserState()).toEqual(store.DEFAULT_USER_STATE);

    await fs.writeFile(store.USER_STATE_PATH, 'null', 'utf8');
    expect(await store.readUserState()).toEqual(store.DEFAULT_USER_STATE);

    await fs.writeFile(
      store.USER_STATE_PATH,
      JSON.stringify({
        progress: ['bad'],
        assessmentAttempts: 'bad',
        editorFontSize: 'bad',
        layoutMode: 'invalid',
      }),
      'utf8',
    );
    const normalized = await store.readUserState();
    expect(normalized).toEqual(store.DEFAULT_USER_STATE);
  });

  it('supports custom question CRUD, overrides, and corrupted file recovery', async () => {
    const store = await import('../server/store');
    expect(await store.readCustomQuestions()).toEqual([]);

    const sampleQuestion: Question = {
      id: '',
      slug: '',
      title: 'Two Sum Custom!',
      difficulty: 'Easy',
      category: 'Arrays',
      functionName: 'twoSum',
      parameterNames: ['nums', 'target'],
      prompt: 'Find pair.',
      sampleInput: 'nums = [1, 2], target = 3',
      sampleOutput: '[0, 1]',
      constraints: ['n >= 2'],
      hints: ['Use a map'],
      optimalComplexity: { time: 'O(n)', space: 'O(n)' },
      starterCode: { javascript: 'function twoSum(nums, target) {}' },
      solutions: [],
      walkthrough: { conceptualOverview: [], codeWalkthrough: [], keyTakeaways: [] },
      testCases: [{ id: 't1', name: 'Basic', input: { nums: [1, 2], target: 3 }, expected: [0, 1] }],
    };

    const created = await store.createCustomQuestion(sampleQuestion);
    expect(created.id).toMatch(/^custom-two-sum-custom-/);
    expect(created.slug).toBe('two-sum-custom');
    expect(created.isCustom).toBe(true);

    // Updating existing custom question by same ID replaces in place
    const replaced = await store.createCustomQuestion({ ...created, title: 'Updated Title' });
    expect(replaced.title).toBe('Updated Title');
    expect((await store.readCustomQuestions())).toHaveLength(1);

    // Upsert override for new ID and existing ID
    const overrideNew = await store.upsertQuestionOverride('override-1', {
      ...sampleQuestion,
      id: 'override-1',
      title: 'Override One',
    });
    expect(overrideNew.slug).toBe('override-one');
    const overrideUpdated = await store.upsertQuestionOverride('override-1', {
      ...overrideNew,
      title: 'Override One Edited',
      slug: '',
    });
    expect(overrideUpdated.slug).toBe('override-one-edited');

    // Delete existing and non-existing
    expect(await store.deleteCustomQuestion('non-existent')).toBe(false);
    expect(await store.deleteCustomQuestion(created.id)).toBe(true);
    expect(await store.deleteCustomQuestion('override-1')).toBe(true);
    expect(await store.readCustomQuestions()).toEqual([]);

    // Corrupted JSON & non-array JSON fallback
    await fs.writeFile(store.CUSTOM_QUESTIONS_PATH, '{bad-json', 'utf8');
    expect(await store.readCustomQuestions()).toEqual([]);
    await fs.writeFile(store.CUSTOM_QUESTIONS_PATH, '{"not":"array"}', 'utf8');
    expect(await store.readCustomQuestions()).toEqual([]);
  });
});
