import { Text, View } from 'react-native';
import type { QuizQuestion } from '../../features/learning/types';
import { styles } from '../theme';
import { Button } from './Button';

export interface QuizFeedbackState {
  readonly correct: boolean;
  readonly message: string;
}

export function QuizFeedback({ feedback }: { readonly feedback: QuizFeedbackState }) {
  return <View accessibilityRole="alert" style={feedback.correct ? styles.feedbackGood : styles.feedbackTry}>
    <Text style={styles.eyebrow}>{feedback.correct ? 'RICHTIG GELÖST' : 'WEITERLERNEN'}</Text>
    <Text style={styles.text}>{feedback.message}</Text>
  </View>;
}

export function ProgressMeter({ current, total }: { readonly current: number; readonly total: number }) {
  const percent = total > 0 ? Math.min(100, Math.max(0, Math.round((current / total) * 100))) : 0;
  return <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: total, now: current }}
    style={styles.progressTrack}>
    <View style={[styles.progressFill, { width: `${percent}%` }]} />
  </View>;
}

export function SourceFooter({ question, openSource }: {
  readonly question: QuizQuestion;
  readonly openSource: (url: string) => Promise<void>;
}) {
  const source = question.sources[0];
  return <>
    {source && <Button secondary label={`${source.reference} öffnen`} onPress={() => { void openSource(source.url); }} />}
    <Text style={styles.muted}>Quelle: {question.sources.map((item) => item.reference).join(', ')}. Fachliche Prüfung ausstehend; nicht als religiöse Freigabe verstehen. Pro Frage gibt es einmal pro Schweizer Kalendertag XP. Der Fortschritt bewertet Wissen, nicht Frömmigkeit.</Text>
  </>;
}

export function answerFeedback(
  correct: boolean,
  alreadyAnswered: boolean,
  awardedXp: number,
  question: QuizQuestion,
): string {
  return `${correct ? 'Richtig.' : 'Diese Antwort stimmt nicht.'} ${question.explanation} ${alreadyAnswered ? 'Heute bereits beantwortet.' : `+${awardedXp} XP`}`;
}
