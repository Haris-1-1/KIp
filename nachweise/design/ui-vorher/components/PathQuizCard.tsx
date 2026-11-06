import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { LearningApp } from '../../application/useLearning';
import type { LearningPathStep, QuizQuestion } from '../../features/learning/types';
import { Button } from './Button';
import { Card } from './Card';
import { answerFeedback, ProgressMeter, QuizFeedback, SourceFooter } from './QuizShared';
import type { QuizFeedbackState } from './QuizShared';
import { colors, styles } from '../theme';

interface Props {
  readonly step: LearningPathStep;
  readonly questions: readonly QuizQuestion[];
  readonly learning: LearningApp;
  readonly openSource: (url: string) => Promise<void>;
}

interface SessionResult {
  readonly correct: number;
  readonly earnedXp: number;
  readonly perfectRoundCompleted: boolean;
}

export function PathQuizCard({ step, questions, learning, openSource }: Props) {
  const answering = useRef(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [feedback, setFeedback] = useState<QuizFeedbackState | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [result, setResult] = useState<SessionResult | null>(null);
  const question = questions[questionIndex];

  function restart() {
    answering.current = false;
    learning.beginRound(step.id, questions);
    setQuestionIndex(0);
    setFeedback(null);
    setCorrectCount(0);
    setEarnedXp(0);
    setResult(null);
  }

  if (!question) return null;

  if (result) {
    const percentage = Math.round((result.correct / questions.length) * 100);
    return <Card hero>
      <Text style={styles.eyebrow}>RUNDE ABGESCHLOSSEN</Text>
      <Text style={localStyles.summaryTitle}>{result.correct} von {questions.length} richtig</Text>
      <View style={localStyles.resultRow}>
        <ResultStat value={`${percentage}%`} label="RICHTIG" />
        <ResultStat value={`+${result.earnedXp}`} label="XP DIESE RUNDE" />
      </View>
      {result.perfectRoundCompleted
        ? <View accessibilityRole="alert" style={styles.feedbackGood}>
          <Text style={styles.eyebrow}>PERFEKTE RUNDE</Text>
          <Text style={styles.text}>Alle Fragen wurden beim ersten Versuch richtig gelöst. Der Nachweis für heute ist gespeichert.</Text>
        </View>
        : <Text style={styles.muted}>Du kannst den Schritt direkt wiederholen. Bereits heute beantwortete Fragen geben dabei keine weiteren XP.</Text>}
      <Button label="Runde neu starten" disabled={!learning.ready} onPress={restart} />
      <Text style={styles.muted}>Der Fortschritt zeigt dein beantwortetes Wissen in dieser App und bewertet keine Frömmigkeit.</Text>
    </Card>;
  }

  const answered = questionIndex + (feedback ? 1 : 0);
  return <Card hero>
    <Text style={styles.eyebrow}>PFADSCHRITT · {step.title.toUpperCase()}</Text>
    <Text style={styles.muted}>{step.description}</Text>
    <View style={styles.quizHeader}>
      <Text style={styles.badge}>FRAGE {questionIndex + 1} VON {questions.length}</Text>
      <Text style={styles.quizCount}>{correctCount} RICHTIG</Text>
    </View>
    <ProgressMeter current={answered} total={questions.length} />
    <Text style={styles.muted}>Für eine perfekte Runde müssen alle Fragen dieses Schritts am selben Schweizer Tag beim ersten Versuch richtig sein.</Text>
    {learning.round?.failed && <Text style={styles.notice}>Heute ist in diesem Schritt keine perfekte Runde mehr möglich. Die Fragen bleiben normal lernbar.</Text>}
    <Text style={styles.text}>{question.prompt}</Text>
    {!feedback && question.options.map((option, index) => <Button key={`${index}:${option}`} secondary
      disabled={!learning.ready} label={option} onPress={() => {
        if (answering.current) return;
        answering.current = true;
        const answer = learning.answerRound(question, index);
        if (!answer) { answering.current = false; return; }
        setCorrectCount((value) => value + Number(answer.correct));
        setEarnedXp((value) => value + answer.awardedXp);
        setFeedback({
          correct: answer.correct,
          message: answerFeedback(answer.correct, answer.alreadyAnswered, answer.awardedXp, question),
        });
      }} />)}
    {feedback && <>
      <QuizFeedback feedback={feedback} />
      <Button label={questionIndex === questions.length - 1 ? 'Ergebnis ansehen' : 'Nächste Frage'} onPress={() => {
        if (questionIndex === questions.length - 1) {
          setResult({
            correct: correctCount,
            earnedXp,
            perfectRoundCompleted: Boolean(learning.round?.complete),
          });
          return;
        }
        answering.current = false;
        setQuestionIndex((value) => value + 1);
        setFeedback(null);
      }} />
    </>}
    <SourceFooter question={question} openSource={openSource} />
  </Card>;
}

function ResultStat({ value, label }: { readonly value: string; readonly label: string }) {
  return <View style={localStyles.resultStat}>
    <Text style={localStyles.resultValue}>{value}</Text>
    <Text style={localStyles.resultLabel}>{label}</Text>
  </View>;
}

const localStyles = StyleSheet.create({
  summaryTitle: { color: colors.text, fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.7 },
  resultRow: { flexDirection: 'row', gap: 10 },
  resultStat: { flex: 1, minWidth: 0, borderWidth: 1, borderColor: colors.border, borderRadius: 16,
    backgroundColor: colors.surface, paddingHorizontal: 14, paddingVertical: 16, gap: 4 },
  resultValue: { color: colors.gold, fontSize: 24, lineHeight: 29, fontWeight: '700', fontVariant: ['tabular-nums'] },
  resultLabel: { color: colors.muted, fontSize: 10, lineHeight: 14, fontWeight: '700', letterSpacing: 1 },
});
