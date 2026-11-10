import { useEffect, useRef } from 'react';
import { Animated, Text, View } from 'react-native';
import type { QuizQuestion } from '../../features/learning/types';
import { useTheme } from '../theme';
import { Button } from './Button';
import { MotionView, useReducedMotion } from './Motion';

export interface QuizFeedbackState {
  readonly correct: boolean;
  readonly message: string;
  readonly reward?: { readonly previousXp: number; readonly xp: number };
}

export function QuizFeedback({ feedback }: { readonly feedback: QuizFeedbackState }) {
  const { styles } = useTheme();
  return <MotionView animateNested resetKey={feedback.message} accessibilityRole="alert" style={feedback.correct ? styles.feedbackGood : styles.feedbackTry}>
    <Text style={styles.eyebrow}>{feedback.correct ? 'RICHTIG' : 'NOCH NICHT'}</Text>
    <Text style={styles.text}>{feedback.message}</Text>
  </MotionView>;
}

export function ProgressMeter({ current, total, label }: { readonly current: number; readonly total: number; readonly label?: string }) {
  const { styles } = useTheme();
  const percent = total > 0 ? Math.min(100, Math.max(0, Math.round((current / total) * 100))) : 0;
  const reduced = useReducedMotion();
  const fill = useRef(new Animated.Value(percent)).current;
  useEffect(() => {
    fill.stopAnimation();
    if (reduced) { fill.setValue(percent); return; }
    const animation = Animated.timing(fill, { toValue: percent, duration: 200, useNativeDriver: false, isInteraction: false });
    animation.start();
    return () => animation.stop();
  }, [fill, percent, reduced]);
  return <View accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: total, now: current }}
    style={styles.progressTrack}>
    <Animated.View style={[styles.progressFill, { width: fill.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) }]} />
  </View>;
}

export function SourceFooter({ question, openSource, practice = false }: {
  readonly question: QuizQuestion;
  readonly openSource: (url: string) => Promise<void>;
  readonly practice?: boolean;
}) {
  const { styles } = useTheme();
  const source = question.sources[0];
  return <>
    {source && <Button secondary label={`${source.reference} öffnen`} onPress={() => { void openSource(source.url); }} />}
    <Text style={styles.muted}>Quelle: {question.sources.map((item) => item.reference).join(', ')}. Fachliche Prüfung ausstehend; nicht als religiöse Freigabe verstehen. {practice ? 'Diese Übung vergibt keine XP.' : 'Pro Frage gibt es einmal pro Schweizer Kalendertag XP.'} Der Fortschritt bewertet Wissen, nicht Frömmigkeit.</Text>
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
