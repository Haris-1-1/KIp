import assert from 'node:assert/strict';
import test from 'node:test';
import { LearningProgressStore } from '../src/application/learningProgressStore.ts';
import {
  createLearningProgressRepository,
  decodeLearningProgress,
  encodeLearningProgress,
  LEARNING_PROGRESS_KEY,
  MAX_LEARNING_PROGRESS_LENGTH,
} from '../src/data/learningProgressRepository.ts';
import { emptyProgress } from '../src/features/gamification/progress.ts';
import { QUESTIONS } from '../src/features/learning/questions.ts';

const legacy = {
  xp: 10, correctAnswers: 1, totalAnswers: 1, streak: 1,
  lastDay: '2026-10-21', awardedKeys: ['2026-10-21:grundlagen-qibla'],
};

test('Codec liest v1, schreibt danach v4 und weist unbekannte, defekte oder übergroße Daten ab', () => {
  const loaded = decodeLearningProgress(JSON.stringify({ version: 1, progress: legacy }));
  assert.equal(loaded.sourceVersion, 1);
  assert.deepEqual(loaded.progress.perfectRoundKeys, []);
  assert.deepEqual(loaded.progress.reviewStates, []);
  assert.deepEqual(loaded.progress.reviewOutcomeStats,
    { laterAfterIncorrectAttempts: 0, laterAfterIncorrectCorrect: 0 });
  assert.equal(JSON.parse(encodeLearningProgress(loaded.progress)).version, 4);
  assert.throws(() => decodeLearningProgress(JSON.stringify({ version: 5, progress: legacy })), /Version/u);
  assert.throws(() => decodeLearningProgress(JSON.stringify({ version: 2, progress: legacy, ignored: true })), /Version/u);
  assert.throws(() => decodeLearningProgress('{'), /JSON/u);
  assert.throws(() => decodeLearningProgress('x'.repeat(MAX_LEARNING_PROGRESS_LENGTH + 1)), /Größe/u);
});

test('Codec blockiert unmögliche Tage und doppelte oder malformed Antwortschlüssel', () => {
  const impossibleDay = { ...legacy, lastDay: '2026-02-30', awardedKeys: ['2026-02-30:alte-frage'] };
  const duplicateKeys = { ...legacy,
    awardedKeys: ['2026-10-21:retirierte-frage', '2026-10-21:retirierte-frage'] };
  const malformedKey = { ...legacy, awardedKeys: ['2026-10-21:../frage'] };
  assert.throws(() => decodeLearningProgress(JSON.stringify({ version: 2, progress: impossibleDay })), /ungültig/u);
  assert.throws(() => decodeLearningProgress(JSON.stringify({ version: 2, progress: duplicateKeys })), /ungültig/u);
  assert.throws(() => decodeLearningProgress(JSON.stringify({ version: 2, progress: malformedKey })), /ungültig/u);
  assert.equal(decodeLearningProgress(JSON.stringify({ version: 2,
    progress: { ...legacy, awardedKeys: ['2026-10-21:retirierte-frage'] } })).progress.totalAnswers, 1);
});

test('Beim Laden werden Zustände entfernter Fragen aus dem aktiven Fortschritt entfernt', async () => {
  const progress = {
    ...decodeLearningProgress(JSON.stringify({ version: 2, progress: legacy })).progress,
    reviewStates: [
      { questionId: QUESTIONS[0].id, dueDay: '2026-10-22', intervalDays: 1, lastResult: 'incorrect' },
      { questionId: 'retirierte-frage', dueDay: '2026-10-22', intervalDays: 1, lastResult: 'incorrect' },
    ],
  };
  let writes = 0;
  const store = new LearningProgressStore({
    async load() { return { progress, sourceVersion: 3 }; },
    async save() { writes += 1; },
  });
  assert.equal(await store.load(), true);
  assert.deepEqual(store.getSnapshot().progress.reviewStates.map((state) => state.questionId), [QUESTIONS[0].id]);
  assert.equal(writes, 0);
});

test('Fehlerhaftes Laden sperrt Antworten, bewahrt Rohdaten und kann explizit erneut geladen werden', async () => {
  const original = JSON.stringify({ version: 99, progress: legacy });
  let raw = original;
  let writes = 0;
  const storage = {
    async getItem(key) { assert.equal(key, LEARNING_PROGRESS_KEY); return raw; },
    async setItem(key, value) { writes += 1; raw = value; },
  };
  const store = new LearningProgressStore(createLearningProgressRepository(storage));
  assert.equal(await store.load(), false);
  assert.equal(store.getSnapshot().loadState, 'error');
  assert.equal(await store.answer(QUESTIONS[0], 0, false, Date.parse('2026-10-21T12:00:00Z')), null);
  assert.equal(writes, 0);
  assert.equal(raw, original);

  raw = JSON.stringify({ version: 1, progress: legacy });
  assert.equal(await store.load(), true);
  assert.equal(store.getSnapshot().loadState, 'ready');
  assert.deepEqual(store.getSnapshot().progress.perfectRoundKeys, []);
});

test('Schreibfehler veröffentlicht weder Antwort noch XP und dieselbe Frage kann erneut versucht werden', async () => {
  let fail = true;
  let writes = 0;
  const repository = {
    async load() { return { progress: emptyProgress(), sourceVersion: null }; },
    async save() { writes += 1; if (fail) throw new Error('disk full'); },
  };
  const store = new LearningProgressStore(repository);
  await store.load();
  const now = Date.parse('2026-10-21T12:00:00Z');
  assert.equal(await store.answer(QUESTIONS[0], QUESTIONS[0].correctIndex, false, now), null);
  assert.equal(store.getSnapshot().progress.xp, 0);
  assert.match(store.getSnapshot().error, /erneut versuchen/u);
  fail = false;
  const retried = await store.answer(QUESTIONS[0], QUESTIONS[0].correctIndex, false, now);
  assert.equal(retried?.awardedXp, 10);
  assert.equal(store.getSnapshot().progress.xp, 10);
  assert.equal(store.getSnapshot().error, null);
  assert.equal(writes, 2);
});

test('Parallele Doppelklicks erzeugen nur einen Schreibvorgang', async () => {
  let release;
  const pending = new Promise((resolve) => { release = resolve; });
  let writes = 0;
  const store = new LearningProgressStore({
    async load() { return { progress: emptyProgress(), sourceVersion: null }; },
    async save() { writes += 1; await pending; },
  });
  assert.equal(store.beginRound('grundlagen', [QUESTIONS[0]]), false);
  await store.load();
  const now = Date.parse('2026-10-21T12:00:00Z');
  const first = store.answer(QUESTIONS[0], QUESTIONS[0].correctIndex, false, now);
  assert.equal(store.beginRound('grundlagen', [QUESTIONS[0]], now), false);
  const duplicate = store.answer(QUESTIONS[0], QUESTIONS[0].correctIndex, false, now);
  assert.equal(await duplicate, null);
  assert.equal(writes, 1);
  release();
  assert.equal((await first)?.awardedXp, 10);
  assert.equal(store.getSnapshot().progress.totalAnswers, 1);
});

test('Rundenfortschritt und perfekte Runde werden gemeinsam erst nach erfolgreichem Schreiben übernommen', async () => {
  let failNext = false;
  const store = new LearningProgressStore({
    async load() { return { progress: emptyProgress(), sourceVersion: null }; },
    async save() { if (failNext) { failNext = false; throw new Error('write failed'); } },
  });
  await store.load();
  const questions = [QUESTIONS[0], QUESTIONS[1]];
  const now = Date.parse('2026-10-21T12:00:00Z');
  assert.equal(store.beginRound('grundlagen', questions, now), true);
  assert.ok(await store.answer(questions[0], questions[0].correctIndex, true, now));
  failNext = true;
  assert.equal(await store.answer(questions[1], questions[1].correctIndex, true, now), null);
  assert.equal(store.getSnapshot().progress.totalAnswers, 1);
  assert.deepEqual(store.getSnapshot().round?.answeredIds, [questions[0].id]);
  assert.deepEqual(store.getSnapshot().progress.perfectRoundKeys, []);

  const retried = await store.answer(questions[1], questions[1].correctIndex, true, now);
  assert.equal(retried?.perfectRoundCompleted, true);
  assert.equal(store.getSnapshot().progress.totalAnswers, 2);
  assert.deepEqual(store.getSnapshot().progress.perfectRoundKeys, ['2026-10-21:grundlagen']);
});
