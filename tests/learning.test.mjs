import test from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS } from '../src/features/learning/questions.ts';
import { activeStreak, emptyProgress, parseProgress, rankForXp } from '../src/features/gamification/progress.ts';
import { answerQuestion, swissDay } from '../src/engines/learning/quizEngine.ts';
import { dailyChallenge, dailyChallengeForDay } from '../src/engines/learning/dailyChallenge.ts';
import { pathProgress, questionsForPath } from '../src/engines/learning/learningPaths.ts';
import { validateQuestionPool } from '../src/engines/learning/questionValidation.ts';
import { LEARNING_CATEGORIES } from '../src/features/learning/types.ts';
import { LEARNING_PATHS } from '../src/features/learning/paths.ts';
import { MODULES } from '../src/features/registry.ts';
import { achievementStates } from '../src/engines/gamification/achievements.ts';
import { advancePerfectRound, recordPerfectRound, startPerfectRound } from '../src/engines/gamification/perfectRound.ts';
import { learningLightForXp } from '../src/engines/gamification/learningLight.ts';
import { LEARNING_LIGHT_LEVELS } from '../src/features/gamification/learningLight.ts';
import { summarizeReviewOutcomes } from '../src/engines/learning/reviewOutcomeAnalysis.ts';
import { lumiRoundFeedback } from '../src/engines/learning/lumiLearningFeedback.ts';

const now = Date.parse('2026-10-09T12:00:00Z');
const question = QUESTIONS[0];

test('Richtige Antwort gibt XP und startet Lern-Streak; Wiederholung gibt keine XP', () => {
  const first = answerQuestion(emptyProgress(), question, question.correctIndex, now);
  assert.equal(first.awardedXp, 10);
  assert.equal(first.progress.streak, 1);
  const repeated = answerQuestion(first.progress, question, question.correctIndex, now);
  assert.equal(repeated.awardedXp, 0);
  assert.equal(repeated.progress.totalAnswers, 1);
  assert.equal(repeated.alreadyAnswered, true);
});

test('Falsche Antwort gibt keine XP und laesst sich heute nicht nachtraeglich farmen', () => {
  const first = answerQuestion(emptyProgress(), question, 1, now);
  assert.equal(first.correct, false);
  assert.equal(first.progress.xp, 0);
  const retry = answerQuestion(first.progress, question, question.correctIndex, now);
  assert.equal(retry.progress.xp, 0);
});

test('Streak steigt am naechsten Tag und beginnt nach einer Luecke neu', () => {
  const first = answerQuestion(emptyProgress(), question, 0, now);
  const next = answerQuestion(first.progress, question, 0, now + 86_400_000);
  assert.equal(next.progress.streak, 2);
  const later = answerQuestion(next.progress, question, 0, now + 3 * 86_400_000);
  assert.equal(later.progress.streak, 1);
  assert.equal(later.progress.xp, 30);
});

test('Schweizer Tagesgrenze gilt unabhaengig von der Geraetezeitzone', () => {
  assert.equal(swissDay(Date.parse('2026-10-09T22:30:00Z')), '2026-10-10');
  assert.equal(swissDay(Date.parse('2026-12-09T22:30:00Z')), '2026-12-09');
});

test('Die Daily Challenge bleibt am selben Schweizer Kalendertag stabil und wechselt am Folgetag', () => {
  const morning = dailyChallenge(QUESTIONS, Date.parse('2026-01-01T07:00:00Z'));
  const evening = dailyChallenge(QUESTIONS, Date.parse('2026-01-01T21:00:00Z'));
  const nextDay = dailyChallenge(QUESTIONS, Date.parse('2026-01-02T07:00:00Z'));
  assert.equal(morning.id, evening.id);
  assert.notEqual(morning.id, nextDay.id);
  assert.equal(morning.id, dailyChallengeForDay(QUESTIONS, '2026-01-01').id);
});

test('Zuercher Mitternacht wird im Winter, Sommer und am DST-Wechseltag korrekt erkannt', () => {
  assert.equal(swissDay(Date.parse('2026-12-31T22:59:59Z')), '2026-12-31');
  assert.equal(swissDay(Date.parse('2026-12-31T23:00:00Z')), '2027-01-01');
  assert.equal(swissDay(Date.parse('2026-06-30T21:59:59Z')), '2026-06-30');
  assert.equal(swissDay(Date.parse('2026-06-30T22:00:00Z')), '2026-07-01');
  assert.equal(swissDay(Date.parse('2026-03-28T22:59:59Z')), '2026-03-28');
  assert.equal(swissDay(Date.parse('2026-03-28T23:00:00Z')), '2026-03-29');
  assert.equal(swissDay(Date.parse('2026-10-24T21:59:59Z')), '2026-10-24');
  assert.equal(swissDay(Date.parse('2026-10-24T22:00:00Z')), '2026-10-25');
});

test('Daily Challenge lehnt ungueltige Zeitpunkte, Tage und leere Pools ab', () => {
  assert.throws(() => swissDay(NaN), /Ungueltiger Zeitpunkt/u);
  assert.throws(() => dailyChallengeForDay(QUESTIONS, '2026-02-30'), /Ungueltiger Schweizer Kalendertag/u);
  assert.throws(() => dailyChallengeForDay(QUESTIONS, '2026-2-03'), /Ungueltiger Schweizer Kalendertag/u);
  assert.throws(() => dailyChallengeForDay([], '2026-02-03'), /benoetigt Fragen/u);
});

test('Ungueltige Antwort-Indizes werden abgewiesen', () => {
  for (const choice of [-1, 1.5, 4, NaN]) assert.throws(() => answerQuestion(emptyProgress(), question, choice, now));
});

test('Der Fragenpool ist gross, strukturell gueltig und deckt alle Kategorien ab', () => {
  assert.equal(QUESTIONS.length, 28);
  assert.deepEqual(validateQuestionPool(QUESTIONS), { valid: true, errors: [] });
  assert.deepEqual(new Set(QUESTIONS.map((item) => item.category)), new Set(LEARNING_CATEGORIES));
  assert.equal(new Set(QUESTIONS.map((item) => item.id)).size, QUESTIONS.length);
  assert.deepEqual(new Set(QUESTIONS.map((item) => item.correctIndex)), new Set([0, 1, 2, 3]));
});

test('Lernpfade decken jede Kategorie und jede Frage genau einmal ab', () => {
  const stepCategories = LEARNING_PATHS.flatMap((path) => path.steps.map((step) => step.category));
  assert.deepEqual(new Set(stepCategories), new Set(LEARNING_CATEGORIES));
  assert.equal(stepCategories.length, LEARNING_CATEGORIES.length);
  const coveredIds = LEARNING_PATHS.flatMap((path) => questionsForPath(path, QUESTIONS).map((item) => item.id));
  assert.equal(coveredIds.length, QUESTIONS.length);
  assert.equal(new Set(coveredIds).size, QUESTIONS.length);
  assert.deepEqual(new Set(coveredIds), new Set(QUESTIONS.map((item) => item.id)));
});

test('Pfadfortschritt wird aus beantworteten Fragen abgeleitet und ignoriert fremde Schluessel', () => {
  const path = LEARNING_PATHS[0];
  const pathQuestions = questionsForPath(path, QUESTIONS);
  const firstStepQuestions = pathQuestions.filter((item) => item.category === path.steps[0].category);
  const progress = {
    ...emptyProgress(),
    awardedKeys: [
      ...firstStepQuestions.map((item) => `2026-10-09:${item.id}`),
      `2026-10-10:${firstStepQuestions[0].id}`,
      `kein-tag:${pathQuestions.at(-1).id}`,
      '2026-02-30:grundlagen-qibla',
    ],
  };
  const result = pathProgress(path, QUESTIONS, progress);
  assert.equal(result.answered, firstStepQuestions.length);
  assert.equal(result.total, pathQuestions.length);
  assert.equal(result.percent, 50);
  assert.equal(result.complete, false);
  assert.equal(result.steps[0].complete, true);
  assert.equal(result.steps[1].complete, false);
});

test('Leere Pfadschritte bleiben unvollstaendig und erzeugen keinen kuenstlichen Fortschritt', () => {
  const emptyPath = {
    id: 'leer', title: 'Leer', description: 'Test',
    steps: [{ id: 'leer-schritt', title: 'Leer', description: 'Test', category: 'Gebet' }],
  };
  const result = pathProgress(emptyPath, [], emptyProgress());
  assert.deepEqual(result, {
    answered: 0, total: 0, percent: 0, complete: false,
    steps: [{ step: emptyPath.steps[0], answered: 0, total: 0, complete: false }],
  });
});

test('Jede Frage hat vier Antworten, direkte Quran-Quellen und ausstehendes Fachreview', () => {
  for (const item of QUESTIONS) {
    assert.equal(item.options.length, 4);
    assert.equal(new Set(item.options).size, 4);
    assert.ok(item.correctIndex >= 0 && item.correctIndex < item.options.length);
    assert.equal(item.reviewStatus, 'pending-scholar-review');
    assert.ok(item.sources.length > 0);
    for (const source of item.sources) {
      assert.equal(source.kind, 'quran');
      assert.match(source.reference, /^Quran \d{1,3}:\d{1,3}$/);
      assert.match(source.url, /^https:\/\/quran\.com\/\d{1,3}\/\d{1,3}$/);
    }
  }
});

test('Der Pool enthaelt keine abwertenden oder froemmigkeitsbewertenden Formulierungen', () => {
  const content = QUESTIONS.flatMap((item) => [item.prompt, item.explanation, ...item.options]).join(' ').toLocaleLowerCase('de-CH');
  const prohibited = [
    /\bketzer/, /\bungläubig/, /\bsekten?\b/, /\btakfir\b/,
    /schlechter muslim/, /besserer muslim/, /wahrer muslim/, /kommt in die hölle/,
  ];
  for (const pattern of prohibited) assert.doesNotMatch(content, pattern);
});

test('Strenge Poolvalidierung lehnt Duplikate, fehlende Quellen und falsche Links ab', () => {
  const duplicate = [{ ...question }, { ...question }];
  assert.equal(validateQuestionPool(duplicate).valid, false);
  assert.equal(validateQuestionPool([{ ...question, sources: [] }]).valid, false);
  assert.equal(validateQuestionPool([{ ...question, sources: [{ ...question.sources[0], url: 'http://example.test' }] }]).valid, false);
  assert.equal(validateQuestionPool([{ ...question, reviewStatus: 'reviewed' }]).valid, false);
});

test('Korrupter Fortschritt wird abgelehnt; gueltiger Fortschritt ist lesbar', () => {
  assert.deepEqual(parseProgress(emptyProgress()), emptyProgress());
  assert.equal(parseProgress({ ...emptyProgress(), xp: -1 }), null);
  assert.equal(parseProgress({ ...emptyProgress(), correctAnswers: 10 }), null);
  assert.equal(parseProgress({ ...emptyProgress(), awardedKeys: [123] }), null);
  assert.equal(parseProgress({ ...emptyProgress(), lastDay: '2026-02-30' }), null);
  assert.equal(parseProgress({ ...emptyProgress(), awardedKeys: ['2026-02-30:alte-frage'] }), null);
  assert.equal(parseProgress({ ...emptyProgress(), awardedKeys: ['2026-10-09:../frage'] }), null);
  assert.equal(parseProgress({ ...emptyProgress(), awardedKeys: ['2026-10-09:alte-frage', '2026-10-09:alte-frage'] }), null);
  assert.ok(parseProgress({ ...emptyProgress(), awardedKeys: ['2026-10-09:retirierte-frage'] }));
  const review = { questionId: question.id, dueDay: '2026-10-10', intervalDays: 1, lastResult: 'incorrect' };
  assert.ok(parseProgress({ ...emptyProgress(), reviewStates: [review] }));
  assert.equal(parseProgress({ ...emptyProgress(), reviewStates: [{ ...review, dueDay: '2026-02-30' }] }), null);
  assert.equal(parseProgress({ ...emptyProgress(), reviewStates: [{ ...review, intervalDays: 31 }] }), null);
  assert.equal(parseProgress({ ...emptyProgress(), reviewStates: [review, review] }), null);
  assert.equal(parseProgress({ ...emptyProgress(), reviewStates: [{ ...review, extra: true }] }), null);
  assert.equal(rankForXp(0), 'Explorer');
  assert.equal(rankForXp(100), 'Seeker');
});

test('Learning-v1-Fortschritt migriert ohne erfundene perfekte Runden', () => {
  const legacy = { xp: 10, correctAnswers: 1, totalAnswers: 1, streak: 1,
    lastDay: '2026-10-09', awardedKeys: [`2026-10-09:${question.id}`] };
  assert.deepEqual(parseProgress(legacy), { ...legacy, perfectRoundKeys: [], reviewStates: [],
    reviewOutcomeStats: { laterAfterIncorrectAttempts: 0, laterAfterIncorrectCorrect: 0 } });
});

test('Spätere Antwort nach einem Fehler wird deskriptiv und ohne Sofortübung gezählt', () => {
  const wrongChoice = (question.correctIndex + 1) % question.options.length;
  const failed = answerQuestion(emptyProgress(), question, wrongChoice, now);
  assert.deepEqual(failed.progress.reviewOutcomeStats,
    { laterAfterIncorrectAttempts: 0, laterAfterIncorrectCorrect: 0 });
  const sameDay = answerQuestion(failed.progress, question, question.correctIndex, now);
  assert.equal(sameDay.alreadyAnswered, true);
  assert.deepEqual(sameDay.progress.reviewOutcomeStats, failed.progress.reviewOutcomeStats);

  const later = answerQuestion(failed.progress, question, question.correctIndex, now + 86_400_000);
  assert.deepEqual(later.progress.reviewOutcomeStats,
    { laterAfterIncorrectAttempts: 1, laterAfterIncorrectCorrect: 1 });
  const afterCorrect = answerQuestion(later.progress, question, question.correctIndex, now + 2 * 86_400_000);
  assert.deepEqual(afterCorrect.progress.reviewOutcomeStats, later.progress.reviewOutcomeStats);
  assert.deepEqual(summarizeReviewOutcomes(later.progress.reviewOutcomeStats), {
    attempts: 1, correct: 1, correctPercent: 100,
    description: '1 von 1 späteren Wiederholungen wurden richtig beantwortet (100 %).',
  });
});

test('Lernauswertung bleibt bei N gleich null ehrlich und Lumi reagiert deterministisch', () => {
  const emptySummary = summarizeReviewOutcomes(emptyProgress().reviewOutcomeStats);
  assert.equal(emptySummary.correctPercent, null);
  assert.match(emptySummary.description, /Noch keine/u);
  const input = { stepId: 'grundlagen', day: '2026-10-09', correct: 3, total: 5, dueReviews: 2 };
  assert.equal(lumiRoundFeedback(input), lumiRoundFeedback(input));
  assert.match(lumiRoundFeedback(input), /2 fällige Fragen/u);
  assert.throws(() => lumiRoundFeedback({ ...input, correct: 6 }), /Ungültige/u);
});

test('Eine fehlerfreie Runde wird genau einmal je Schweizer Tag und Schritt gespeichert', () => {
  const roundQuestions = QUESTIONS.filter((item) => item.category === 'Grundlagen');
  let round = startPerfectRound('grundlagen', roundQuestions, now);
  for (const item of roundQuestions) round = advancePerfectRound(round, item.id, true, false, now);
  assert.equal(round.complete, true);
  const recorded = recordPerfectRound(emptyProgress(), round);
  assert.deepEqual(recorded.perfectRoundKeys, ['2026-10-09:grundlagen']);
  assert.strictEqual(recordPerfectRound(recorded, round), recorded);
  assert.equal(recorded.xp, 0);
});

test('Falsche, wiederholte, fremde oder tagesuebergreifende Antworten verhindern eine perfekte Runde', () => {
  const roundQuestions = QUESTIONS.filter((item) => item.category === 'Grundlagen');
  const initial = startPerfectRound('grundlagen', roundQuestions, now);
  assert.equal(advancePerfectRound(initial, roundQuestions[0].id, false, false, now).failed, true);
  assert.equal(advancePerfectRound(initial, roundQuestions[0].id, true, true, now).failed, true);
  assert.equal(advancePerfectRound(initial, 'fremde-frage', true, false, now).failed, true);
  assert.equal(advancePerfectRound(initial, roundQuestions[0].id, true, false, now + 86_400_000).failed, true);
  const once = advancePerfectRound(initial, roundQuestions[0].id, true, false, now);
  assert.equal(advancePerfectRound(once, roundQuestions[0].id, true, false, now).failed, true);
});

test('Perfekte Runden validieren Schritt und eindeutigen, nichtleeren Fragenumfang', () => {
  assert.throws(() => startPerfectRound('../grundlagen', [question], now));
  assert.throws(() => startPerfectRound('grundlagen', [], now));
  assert.throws(() => startPerfectRound('grundlagen', [question, question], now));
  assert.throws(() => startPerfectRound('grundlagen', [question], Number.NaN));
});

test('Achievements werden aus nicht farmbaren Lernnachweisen abgeleitet', () => {
  const allKeys = QUESTIONS.map((item) => `2026-10-09:${item.id}`);
  const progress = { ...emptyProgress(), correctAnswers: 10, totalAnswers: 10,
    awardedKeys: allKeys, perfectRoundKeys: ['2026-10-09:grundlagen'] };
  const states = achievementStates(progress, LEARNING_PATHS, QUESTIONS);
  assert.equal(states.find((state) => state.achievement.id === 'zehn-richtige').unlocked, true);
  assert.equal(states.find((state) => state.achievement.id === 'erster-lernpfad').unlocked, true);
  assert.equal(states.find((state) => state.achievement.id === 'perfekte-runde').unlocked, true);
  assert.equal(states.find((state) => state.achievement.id === 'fuenf-perfekte-runden').unlocked, false);
  assert.ok(states.every((state) => !/frömmigkeit|glaube|muslim/i.test(`${state.achievement.title} ${state.achievement.description}`)));
});

test('Korrupte oder doppelte Rundennachweise werden abgelehnt', () => {
  assert.equal(parseProgress({ ...emptyProgress(), perfectRoundKeys: ['2026-02-30:grundlagen'] }), null);
  assert.equal(parseProgress({ ...emptyProgress(), perfectRoundKeys: ['2026-10-09:../x'] }), null);
  assert.equal(parseProgress({ ...emptyProgress(), perfectRoundKeys: ['2026-10-09:grundlagen', '2026-10-09:grundlagen'] }), null);
});

test('Unmögliche Wiederholungszähler werden abgelehnt', () => {
  assert.equal(parseProgress({ ...emptyProgress(), reviewOutcomeStats: {
    laterAfterIncorrectAttempts: 1, laterAfterIncorrectCorrect: 2,
  } }), null);
  assert.equal(parseProgress({ ...emptyProgress(), reviewOutcomeStats: {
    laterAfterIncorrectAttempts: -1, laterAfterIncorrectCorrect: 0,
  } }), null);
});

test('Extern konstruierte inkonsistente Abschlusszustaende werden nicht persistiert', () => {
  const progress = emptyProgress();
  const valid = {
    stepId: 'grundlagen', day: '2026-10-09', questionIds: ['frage-a', 'frage-b'],
    answeredIds: ['frage-a', 'frage-b'], failed: false, complete: true,
  };
  for (const invalid of [
    { ...valid, stepId: '../grundlagen' },
    { ...valid, day: '2026-02-30' },
    { ...valid, questionIds: [] },
    { ...valid, questionIds: ['frage-a', 'frage-a'] },
    { ...valid, answeredIds: ['frage-a'] },
    { ...valid, answeredIds: ['frage-a', 'fremd'] },
    { ...valid, answeredIds: ['frage-a', 'frage-a'] },
    { ...valid, questionIds: undefined },
    { ...valid, complete: 'true' },
  ]) assert.strictEqual(recordPerfectRound(progress, invalid), progress);
});

test('Bereits am selben Tag beantwortete Schrittfragen verhindern einen irrefuehrenden Neustart', () => {
  const roundQuestions = QUESTIONS.filter((item) => item.category === 'Grundlagen');
  const blocked = startPerfectRound('grundlagen', roundQuestions, now, [`2026-10-09:${roundQuestions[0].id}`]);
  assert.equal(blocked.failed, true);
  const tomorrow = startPerfectRound('grundlagen', roundQuestions, now + 86_400_000, [`2026-10-09:${roundQuestions[0].id}`]);
  assert.equal(tomorrow.failed, false);
});

test('Eine alte Streak wird nach einer Luecke nicht als aktuell angezeigt', () => {
  const progress = { ...emptyProgress(), lastDay: '2026-10-09', streak: 4 };
  assert.equal(activeStreak(progress, '2026-10-09'), 4);
  assert.equal(activeStreak(progress, '2026-10-10'), 4);
  assert.equal(activeStreak(progress, '2026-10-11'), 0);
  assert.equal(activeStreak(emptyProgress(), '2026-10-11'), 0);
});

test('Lernlicht-Level folgen exakt den XP-Grenzen und zeigen Fortschritt zur naechsten Kosmetik', () => {
  assert.equal(learningLightForXp(0).current.level, 1);
  assert.equal(learningLightForXp(99).current.level, 1);
  assert.equal(learningLightForXp(100).current.level, 2);
  assert.equal(learningLightForXp(249).current.level, 2);
  assert.equal(learningLightForXp(250).current.level, 3);
  assert.equal(learningLightForXp(500).current.level, 4);
  assert.equal(learningLightForXp(1_000).current.level, 5);
  assert.equal(learningLightForXp(2_000).current.level, 6);
  const halfway = learningLightForXp(175);
  assert.equal(halfway.xpIntoLevel, 75);
  assert.equal(halfway.xpForNextLevel, 150);
  assert.equal(halfway.progressPercent, 50);
  assert.equal(halfway.next.minimumXp, 250);
  assert.equal(learningLightForXp(1_000_000).progressPercent, 100);
  assert.equal(learningLightForXp(1_000_000).next, null);
});

test('Lernlicht lehnt ungueltige XP ab und kosmetische Texte enthalten keine religioesen Raenge', () => {
  for (const xp of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, 1_000_001]) {
    assert.throws(() => learningLightForXp(xp), /XP muss/u);
  }
  assert.deepEqual(LEARNING_LIGHT_LEVELS.map((level) => level.minimumXp), [0, 100, 250, 500, 1_000, 2_000]);
  assert.deepEqual(LEARNING_LIGHT_LEVELS.map((level) => level.level), [1, 2, 3, 4, 5, 6]);
  const cosmeticCopy = LEARNING_LIGHT_LEVELS.map((level) => `${level.name} ${level.unlock}`).join(' ');
  assert.doesNotMatch(cosmeticCopy, /imam|scheich|gelehrt|fromm|heilig|glaube|muslim|paradies|moschee|quran/i);
});

test('Der archivierte AI-Chatbot ist kein aktives App-Modul', () => {
  const ids = MODULES.map((module) => module.id);
  assert.equal(ids.length, 10);
  assert.equal(ids.includes('ai'), false);
});
