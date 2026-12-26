import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express, { type Request, type Response } from 'express';
import { BUILTIN_QUESTIONS } from '../src/data/questions.ts';
import type {
  Question,
  RunCodeRequest,
  TestCase,
  UserState,
} from '../src/shared/types.ts';
import { executeCode } from './runner.ts';
import {
  createCustomQuestion,
  deleteCustomQuestion,
  readCustomQuestions,
  readUserState,
  upsertQuestionOverride,
  writeUserState,
} from './store.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));

async function getMergedQuestions(): Promise<Question[]> {
  const customQuestions = await readCustomQuestions();
  const customById = new Map<string, Question>();
  for (const q of customQuestions) {
    customById.set(q.id, q);
  }

  const seen = new Set<string>();
  const merged: Question[] = BUILTIN_QUESTIONS.map((builtin: Question) => {
    seen.add(builtin.id);
    const override = customById.get(builtin.id);
    return override ?? builtin;
  });

  for (const q of customQuestions) {
    if (!seen.has(q.id)) {
      merged.push(q);
    }
  }

  return merged;
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

app.get('/api/questions', async (_req: Request, res: Response) => {
  try {
    const questions = await getMergedQuestions();
    res.json(questions);
  } catch (err) {
    console.error('GET /api/questions failed:', err);
    res.status(500).json({ error: 'Failed to load questions' });
  }
});

app.post('/api/questions', async (req: Request, res: Response) => {
  try {
    const body = req.body as Partial<Question> | undefined;
    if (!body || typeof body !== 'object' || !body.title || !body.functionName) {
      res.status(400).json({ error: 'Question must include title and functionName' });
      return;
    }
    const created = await createCustomQuestion(body as Question);
    res.status(201).json(created);
  } catch (err) {
    console.error('POST /api/questions failed:', err);
    res.status(500).json({ error: 'Failed to create question' });
  }
});

app.put('/api/questions/:id', async (req: Request, res: Response) => {
  try {
    const rawId = req.params.id;
    const id = Array.isArray(rawId) ? rawId[0] : rawId;
    const body = req.body as Partial<Question> | undefined;
    if (!id || !body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid question payload' });
      return;
    }

    const existingList = await getMergedQuestions();
    const existing = existingList.find((q) => q.id === id);
    const merged: Question = existing
      ? { ...existing, ...body, id }
      : ({ ...body, id } as Question);

    const saved = await upsertQuestionOverride(id, merged);
    res.json(saved);
  } catch (err) {
    console.error('PUT /api/questions/:id failed:', err);
    res.status(500).json({ error: 'Failed to update question' });
  }
});

app.delete('/api/questions/:id', async (req: Request, res: Response) => {
  try {
    const rawId = req.params.id;
    const id = Array.isArray(rawId) ? rawId[0] : rawId;
    if (!id) {
      res.status(400).json({ error: 'Missing question id' });
      return;
    }
    const deleted = await deleteCustomQuestion(id);
    if (!deleted) {
      res.status(404).json({ error: 'Custom question not found' });
      return;
    }
    res.json({ deleted: true, id });
  } catch (err) {
    console.error('DELETE /api/questions/:id failed:', err);
    res.status(500).json({ error: 'Failed to delete question' });
  }
});

app.get('/api/state', async (_req: Request, res: Response) => {
  try {
    const state = await readUserState();
    res.json(state);
  } catch (err) {
    console.error('GET /api/state failed:', err);
    res.status(500).json({ error: 'Failed to read user state' });
  }
});

app.put('/api/state', async (req: Request, res: Response) => {
  try {
    const body = req.body as Partial<UserState> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid user state payload' });
      return;
    }
    const saved = await writeUserState(body);
    res.json(saved);
  } catch (err) {
    console.error('PUT /api/state failed:', err);
    res.status(500).json({ error: 'Failed to persist user state' });
  }
});

app.post('/api/run', async (req: Request, res: Response) => {
  try {
    const body = req.body as Partial<RunCodeRequest> | undefined;
    if (!body || !body.questionId || !body.language || typeof body.code !== 'string') {
      res
        .status(400)
        .json({ error: 'Request must include questionId, language, and code' });
      return;
    }

    const questions = await getMergedQuestions();
    const question = questions.find((q) => q.id === body.questionId);
    if (!question) {
      res.status(404).json({ error: `Question "${body.questionId}" not found` });
      return;
    }

    const mode = body.mode === 'submit' ? 'submit' : 'run';
    let baseTests: TestCase[];
    if (mode === 'submit') {
      baseTests = [...question.testCases];
    } else {
      const visibleTests = question.testCases.filter((t) => !t.isHidden);
      baseTests = visibleTests.length > 0 ? visibleTests : [...question.testCases];
    }

    const extraCustomTests: TestCase[] = Array.isArray(body.customTests)
      ? body.customTests.map((t, idx) => ({
          id: t.id || `custom-test-${idx + 1}`,
          name: t.name || `Custom Test ${idx + 1}`,
          input: t.input && typeof t.input === 'object' ? t.input : {},
          expected: t.expected,
          isHidden: false,
        }))
      : [];

    const testsToRun = [...baseTests, ...extraCustomTests];
    const result = await executeCode(question, body.language, body.code, testsToRun);
    res.json(result);
  } catch (err) {
    console.error('POST /api/run failed:', err);
    res.status(500).json({ error: 'Code execution failed unexpectedly' });
  }
});

if (process.env.NODE_ENV === 'production') {
  const distDir = path.join(ROOT_DIR, 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response, next) => {
      if (req.path.startsWith('/api')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }
}

const PORT = Number(
  process.env.PORT || (process.env.NODE_ENV === 'production' ? 3000 : 3001),
);

app.listen(PORT, () => {
  console.log(`AlgoForge server listening on http://localhost:${PORT}`);
});
