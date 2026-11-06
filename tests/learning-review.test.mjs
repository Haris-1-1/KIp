import test from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS } from '../src/features/learning/questions.ts';
import { isPracticeAnswerCorrect, questionsForReview } from '../src/engines/learning/reviewRound.ts';
import {
  adaptiveQuestionsForRound,
  reconcileReviewStates,
  reviewReason,
  updateReviewSchedule,
} from '../src/engines/learning/reviewSchedule.ts';
import { answerQuestion } from '../src/engines/learning/quizEngine.ts';
import { emptyProgress } from '../src/features/gamification/progress.ts';

test('Fehlerwiederholung übernimmt nur falsche Fragen in stabiler Fragenreihenfolge', () => {
  const source = QUESTIONS.slice(0, 4);
  const review = questionsForReview(source, [source[3].id, source[1].id, source[3].id, 'fremde-id']);

  assert.deepEqual(review.map((question) => question.id), [source[1].id, source[3].id]);
  assert.notStrictEqual(review, source);
});

test('Übungsantworten werden lokal korrekt ausgewertet und ungültige Auswahl wird abgewiesen', () => {
  const question = QUESTIONS[0];
  assert.equal(isPracticeAnswerCorrect(question, question.correctIndex), true);
  assert.equal(isPracticeAnswerCorrect(question, (question.correctIndex + 1) % question.options.length), false);
  for (const choice of [-1, 1.5, question.options.length, Number.NaN]) {
    assert.throws(() => isPracticeAnswerCorrect(question, choice), /Ungültige Antwortauswahl/u);
  }
});

test('Ermittlung und Auswertung der Übungsfragen verändern Eingaben nicht', () => {
  const questions = QUESTIONS.slice(0, 3);
  const ids = [questions[2].id, questions[0].id];
  const questionsBefore = [...questions];
  const idsBefore = [...ids];

  const review = questionsForReview(questions, ids);
  isPracticeAnswerCorrect(review[0], review[0].correctIndex);

  assert.deepEqual(questions, questionsBefore);
  assert.deepEqual(ids, idsBefore);
  assert.deepEqual(review.map((question) => question.id), [questions[0].id, questions[2].id]);
});

test('Fehler werden am Folgetag fällig; richtige Antworten vergrößern die Abstände nachvollziehbar', () => {
  const id = QUESTIONS[0].id;
  let states = updateReviewSchedule([], id, false, '2026-03-28');
  assert.deepEqual(states, [{ questionId: id, dueDay: '2026-03-29', intervalDays: 1, lastResult: 'incorrect' }]);
  states = updateReviewSchedule(states, id, true, '2026-03-29');
  assert.equal(states[0].dueDay, '2026-04-01');
  assert.equal(states[0].intervalDays, 3);
  states = updateReviewSchedule(states, id, true, '2026-04-01');
  assert.equal(states[0].dueDay, '2026-04-08');
  assert.equal(states[0].intervalDays, 7);
  states = updateReviewSchedule(states, id, true, '2026-04-08');
  assert.equal(states[0].dueDay, '2026-04-22');
  states = updateReviewSchedule(states, id, true, '2026-04-22');
  assert.equal(states[0].dueDay, '2026-05-22');
  states = updateReviewSchedule(states, id, true, '2026-05-22');
  assert.equal(states[0].dueDay, '2026-06-21');
});

test('Fällige Fehler werden priorisiert und neue Fragen kontrolliert beigemischt', () => {
  const source = QUESTIONS.slice(0, 7);
  const states = [
    { questionId: source[0].id, dueDay: '2026-10-20', intervalDays: 3, lastResult: 'correct' },
    { questionId: source[1].id, dueDay: '2026-10-21', intervalDays: 1, lastResult: 'incorrect' },
    { questionId: source[2].id, dueDay: '2026-10-19', intervalDays: 7, lastResult: 'correct' },
    { questionId: source[3].id, dueDay: '2026-10-22', intervalDays: 1, lastResult: 'incorrect' },
    { questionId: 'entfernte-frage', dueDay: '2026-10-01', intervalDays: 1, lastResult: 'incorrect' },
  ];
  const round = adaptiveQuestionsForRound(source, states, Date.parse('2026-10-21T12:00:00Z'), 5);
  assert.deepEqual(round.map((item) => item.id), [source[1].id, source[2].id, source[0].id, source[4].id, source[5].id]);
  assert.deepEqual(reconcileReviewStates(states, source).map((state) => state.questionId), source.slice(0, 4).map((item) => item.id));
});

test('Eine Runde beginnt ohne Lerndaten sinnvoll und verändert den Fragenpool nicht', () => {
  const source = QUESTIONS.slice(0, 6);
  const before = [...source];
  const round = adaptiveQuestionsForRound(source, [], Date.parse('2026-10-21T12:00:00Z'), 5);
  assert.deepEqual(round.map((item) => item.id), source.slice(0, 5).map((item) => item.id));
  assert.deepEqual(source, before);
  assert.throws(() => adaptiveQuestionsForRound(source, [], Date.now(), 0), /positiv/u);
});

test('Wiederholung am selben Tag ändert weder XP noch Fälligkeit', () => {
  const question = QUESTIONS[0];
  const now = Date.parse('2026-10-21T12:00:00Z');
  const wrongChoice = (question.correctIndex + 1) % question.options.length;
  const wrong = answerQuestion(emptyProgress(), question, wrongChoice, now);
  assert.equal(wrong.progress.reviewStates[0].dueDay, '2026-10-22');
  assert.match(reviewReason(question.id, wrong.progress.reviewStates, Date.parse('2026-10-22T12:00:00Z')), /zuletzt falsch/u);
  const retry = answerQuestion(wrong.progress, question, question.correctIndex, now);
  assert.equal(retry.alreadyAnswered, true);
  assert.equal(retry.awardedXp, 0);
  assert.deepEqual(retry.progress.reviewStates, wrong.progress.reviewStates);
  assert.equal(reviewReason(question.id, wrong.progress.reviewStates, now), null);
});
