import assert from 'node:assert/strict';
import test from 'node:test';
import { LearningProgressStore } from '../src/application/learningProgressStore.ts';
import { dailyMissions } from '../src/engines/gamification/dailyMissions.ts';
import { dailyChallenge } from '../src/engines/learning/dailyChallenge.ts';
import { answerQuestion } from '../src/engines/learning/quizEngine.ts';
import { emptyProgress } from '../src/features/gamification/progress.ts';
import { QUESTIONS } from '../src/features/learning/questions.ts';

const now = Date.parse('2026-10-21T12:00:00Z');
const pool = QUESTIONS.slice(0, 8);

function mission(state, id) {
  const result = state.missions.find((item) => item.id === id);
  assert.ok(result);
  return result;
}

test('frischer Fortschritt startet drei ehrliche, offene Missionen ohne XP-Ableitung', () => {
  const progress = { ...emptyProgress(), xp: 999, correctAnswers: 99, totalAnswers: 99 };
  const state = dailyMissions(progress, pool, now);
  assert.equal(state.day, '2026-10-21');
  assert.equal(state.answeredCount, 0);
  assert.equal(state.categoryCount, 0);
  assert.equal(state.completedCount, 0);
  assert.equal(state.totalCount, 3);
  assert.equal(state.allComplete, false);
  assert.ok(state.missions.every((item) => item.current === 0 && item.complete === false));
  assert.doesNotMatch(state.missions.map((item) => item.description).join(' '), /richtig/u);
});

test('auch eine falsche erste Antwort zählt, die Wiederholung derselben Frage aber nicht erneut', () => {
  const question = pool[0];
  const wrongChoice = (question.correctIndex + 1) % question.options.length;
  const first = answerQuestion(emptyProgress(), question, wrongChoice, now);
  assert.equal(first.correct, false);
  let state = dailyMissions(first.progress, pool, now);
  assert.equal(state.answeredCount, 1);
  assert.equal(state.categoryCount, 1);

  const repeated = answerQuestion(first.progress, question, question.correctIndex, now);
  assert.equal(repeated.alreadyAnswered, true);
  state = dailyMissions(repeated.progress, pool, now);
  assert.equal(state.answeredCount, 1);
  assert.equal(state.categoryCount, 1);
});

test('alte und fremde IDs werden ignoriert und bestätigte Pool-IDs dedupliziert', () => {
  const progress = {
    ...emptyProgress(),
    awardedKeys: [
      `2026-10-20:${pool[0].id}`,
      `2026-10-21:${pool[0].id}`,
      `2026-10-21:${pool[0].id}`,
      '2026-10-21:nicht-im-pool',
    ],
  };
  const state = dailyMissions(progress, pool, now);
  assert.equal(state.answeredCount, 1);
  assert.equal(state.categoryCount, 1);
});

test('Teilfortschritt und vollständiger Abschluss folgen Challenge, Fragenzahl und Kategorien', () => {
  const challenge = dailyChallenge(pool, now);
  const otherCategory = pool.find((item) => item.category !== challenge.category);
  assert.ok(otherCategory);
  const third = pool.find((item) => item.id !== challenge.id && item.id !== otherCategory.id);
  assert.ok(third);

  const partialProgress = {
    ...emptyProgress(),
    awardedKeys: [`2026-10-21:${challenge.id}`, `2026-10-21:${otherCategory.id}`],
  };
  const partial = dailyMissions(partialProgress, pool, now);
  assert.deepEqual(
    partial.missions.map((item) => [item.id, item.current, item.target, item.complete]),
    [['challenge', 1, 1, true], ['explore', 2, 3, false], ['variety', 2, 2, true]],
  );
  assert.equal(partial.completedCount, 2);
  assert.equal(partial.allComplete, false);

  const full = dailyMissions({
    ...partialProgress,
    awardedKeys: [...partialProgress.awardedKeys, `2026-10-21:${third.id}`],
  }, pool, now);
  assert.equal(full.completedCount, 3);
  assert.equal(full.allComplete, true);
});

test('kleine Pools reduzieren Ziele und beschreiben sie dynamisch; leerer Pool ist nie vakuos fertig', () => {
  const oneQuestion = [pool[0]];
  const fresh = dailyMissions(emptyProgress(), oneQuestion, now);
  assert.equal(mission(fresh, 'explore').target, 1);
  assert.equal(mission(fresh, 'variety').target, 1);
  assert.match(mission(fresh, 'explore').description, /1 Frage/u);
  assert.match(mission(fresh, 'variety').description, /1 Kategorie/u);

  const twoQuestions = pool.slice(0, 2);
  const reduced = dailyMissions(emptyProgress(), twoQuestions, now);
  assert.equal(mission(reduced, 'explore').target, 2);
  assert.match(mission(reduced, 'explore').description, /2 verschiedene Fragen/u);

  const answered = dailyMissions({
    ...emptyProgress(), awardedKeys: [`2026-10-21:${oneQuestion[0].id}`],
  }, oneQuestion, now);
  assert.equal(answered.allComplete, true);

  assert.deepEqual(dailyMissions(emptyProgress(), [], now), {
    day: '2026-10-21', missions: [], completedCount: 0, totalCount: 0,
    answeredCount: 0, categoryCount: 0, allComplete: false,
  });
});

test('Schweizer Mitternacht gilt im Winter, Sommer sowie an beiden DST-Wochenenden', () => {
  const boundaries = [
    ['2026-12-31T22:59:59Z', '2026-12-31'], ['2026-12-31T23:00:00Z', '2027-01-01'],
    ['2026-06-30T21:59:59Z', '2026-06-30'], ['2026-06-30T22:00:00Z', '2026-07-01'],
    ['2026-03-28T22:59:59Z', '2026-03-28'], ['2026-03-28T23:00:00Z', '2026-03-29'],
    ['2026-10-24T21:59:59Z', '2026-10-24'], ['2026-10-24T22:00:00Z', '2026-10-25'],
  ];
  for (const [instant, day] of boundaries) {
    assert.equal(dailyMissions(emptyProgress(), pool, Date.parse(instant)).day, day);
  }
  for (const invalid of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    assert.throws(() => dailyMissions(emptyProgress(), pool, invalid), /Ungueltiger Zeitpunkt/u);
  }
});

test('Auswertung verändert weder Progress noch seine Schlüssel', () => {
  const progress = {
    ...emptyProgress(),
    awardedKeys: [`2026-10-21:${pool[0].id}`],
    perfectRoundKeys: ['2026-10-21:grundlagen'],
  };
  const before = structuredClone(progress);
  dailyMissions(progress, pool, now);
  assert.deepEqual(progress, before);
});

test('fertige Missionen wechseln an Schweizer Mitternacht auf offen, XP bleiben erhalten', () => {
  const progress = {
    ...emptyProgress(), xp: 280,
    awardedKeys: pool.map((question) => `2026-06-30:${question.id}`),
  };
  const before = dailyMissions(progress, pool, Date.parse('2026-06-30T21:59:59Z'));
  assert.equal(before.allComplete, true);
  assert.ok(before.missions.every((item) => item.current === item.target));
  const after = dailyMissions(progress, pool, Date.parse('2026-06-30T22:00:00Z'));
  assert.equal(after.day, '2026-07-01');
  assert.equal(after.completedCount, 0);
  assert.equal(after.answeredCount, 0);
  assert.equal(progress.xp, 280);
});

test('die doppelte Herbststunde setzt erledigte Missionen nicht zurück', () => {
  const progress = {
    ...emptyProgress(),
    awardedKeys: pool.map((question) => `2026-10-25:${question.id}`),
  };
  const first = dailyMissions(progress, pool, Date.parse('2026-10-25T00:30:00Z'));
  const repeatedHour = dailyMissions(progress, pool, Date.parse('2026-10-25T01:30:00Z'));
  assert.equal(first.allComplete, true);
  assert.deepEqual(first, repeatedHour);
});

test('Mission erscheint erst nach bestätigtem Store-Write und nach erfolgreichem Retry', async () => {
  let fail = true;
  const store = new LearningProgressStore({
    async load() { return { progress: emptyProgress(), sourceVersion: null }; },
    async save() { if (fail) throw new Error('write failed'); },
  });
  await store.load();
  const question = pool[0];
  const before = dailyMissions(store.getSnapshot().progress, pool, now);

  assert.equal(await store.answer(question, question.correctIndex, false, now), null);
  assert.deepEqual(dailyMissions(store.getSnapshot().progress, pool, now), before);

  fail = false;
  assert.ok(await store.answer(question, question.correctIndex, false, now));
  const confirmed = dailyMissions(store.getSnapshot().progress, pool, now);
  assert.equal(confirmed.answeredCount, 1);
  assert.equal(mission(confirmed, 'explore').current, 1);
});
