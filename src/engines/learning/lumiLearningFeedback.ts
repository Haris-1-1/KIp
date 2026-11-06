export interface LumiRoundFeedbackInput {
  readonly stepId: string;
  readonly day: string;
  readonly correct: number;
  readonly total: number;
  readonly dueReviews: number;
}

/** Deterministic variation avoids random messages changing after a rerender. */
export function lumiRoundFeedback(input: LumiRoundFeedbackInput): string {
  if (!/^[a-z0-9-]{1,60}$/u.test(input.stepId) || !/^\d{4}-\d{2}-\d{2}$/u.test(input.day)
    || !Number.isSafeInteger(input.total) || input.total < 1
    || !Number.isSafeInteger(input.correct) || input.correct < 0 || input.correct > input.total
    || !Number.isSafeInteger(input.dueReviews) || input.dueReviews < 0 || input.dueReviews > input.total) {
    throw new Error('Ungültige Daten für Lumis Lernrückmeldung.');
  }
  const reviewed = input.dueReviews === 1 ? 'eine fällige Frage' : `${input.dueReviews} fällige Fragen`;
  const variants = input.dueReviews > 0
    ? [
      `Du hast heute ${reviewed} wiederholt.`,
      `Heute hast du ${reviewed} erneut angeschaut.`,
      `${reviewed[0]!.toLocaleUpperCase('de-CH')}${reviewed.slice(1)} sind heute bearbeitet.`,
    ]
    : [
      `Du hast die Runde mit ${input.correct} von ${input.total} richtigen Antworten beendet.`,
      `Runde geschafft: ${input.correct} richtig, ${input.total - input.correct} zum Wiederholen.`,
      `Heute hast du ${input.total} Fragen in dieser Runde bearbeitet.`,
    ];
  const key = `${input.stepId}:${input.day}:${input.correct}:${input.dueReviews}`;
  const index = [...key].reduce((sum, character) => sum + character.codePointAt(0)!, 0) % variants.length;
  return variants[index]!;
}
