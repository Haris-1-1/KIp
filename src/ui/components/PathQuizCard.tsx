import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { LearningApp } from '../../application/useLearning';
import { isPracticeAnswerCorrect, questionsForReview } from '../../engines/learning/reviewRound';
import { reviewReason } from '../../engines/learning/reviewSchedule';
import { lumiRoundFeedback } from '../../engines/learning/lumiLearningFeedback';
import { swissDay } from '../../core/swissCalendar';
import type { LearningPathStep, QuizQuestion } from '../../features/learning/types';
import { Button } from './Button';
import { Card } from './Card';
import { DetailsDisclosure } from './DetailsDisclosure';
import { answerFeedback, ProgressMeter, QuizFeedback, SourceFooter } from './QuizShared';
import type { QuizFeedbackState } from './QuizShared';
import { createThemedStyles, tokens, useTheme } from '../theme';

interface Props {
  readonly step: LearningPathStep;
  readonly questions: readonly QuizQuestion[];
  readonly learning: LearningApp;
  readonly now: number;
  readonly openSource: (url: string) => Promise<void>;
  readonly lumiFeedbackEnabled?: boolean;
}

interface SessionResult {
  readonly correct: number;
  readonly earnedXp: number;
  readonly perfectRoundCompleted: boolean;
  readonly incorrectQuestionIds: readonly string[];
}

interface PracticeRound {
  readonly remaining: readonly QuizQuestion[];
  readonly total: number;
}

export function PathQuizCard({ step, questions, learning, now, openSource, lumiFeedbackEnabled = true }: Props) {
  const { styles } = useTheme();
  const localStyles = useLocalStyles();
  const answering = useRef(false);
  const sessionResult = useRef<SessionResult>({ correct: 0, earnedXp: 0,
    perfectRoundCompleted: false, incorrectQuestionIds: [] });
  const dueReviewCount = useRef(questions.filter((item) => reviewReason(
    item.id, learning.progress.reviewStates, now,
  ) !== null).length);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [feedback, setFeedback] = useState<QuizFeedbackState | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [result, setResult] = useState<SessionResult | null>(null);
  const [practice, setPractice] = useState<PracticeRound | null>(null);
  const question = questions[questionIndex];
  const recommendation = question
    ? reviewReason(question.id, learning.progress.reviewStates, now)
    : null;

  function restart() {
    answering.current = false;
    if (!learning.beginRound(step.id, questions)) return;
    sessionResult.current = { correct: 0, earnedXp: 0,
      perfectRoundCompleted: false, incorrectQuestionIds: [] };
    dueReviewCount.current = questions.filter((item) => reviewReason(
      item.id, learning.progress.reviewStates, now,
    ) !== null).length;
    setQuestionIndex(0);
    setFeedback(null);
    setCorrectCount(0);
    setResult(null);
    setPractice(null);
  }

  if (!question) return null;

  if (practice) {
    const practiceQuestion = practice.remaining[0];
    if (!practiceQuestion) {
      return <Card hero>
        <Text style={[localStyles.summaryTitle, localStyles.practiceSummaryTitle]}>Sofortwiederholung abgeschlossen</Text>
        <Text style={styles.text}>Für diese Übung richtig beantwortet.</Text>
        <View style={styles.feedbackGood} accessibilityRole="alert">
          <Text style={styles.eyebrow}>OHNE XP</Text>
          <Text style={styles.text}>Diese Übung dient der Wiederholung. Dein Punktestand bleibt unverändert.</Text>
        </View>
        <Button label="Ganze Runde neu starten" disabled={!learning.ready || learning.saving} onPress={restart} />
        <Text style={styles.muted}>Der Fortschritt bewertet Wissen in dieser App und keine Frömmigkeit.</Text>
      </Card>;
    }

    const solved = practice.total - practice.remaining.length;
    const practiceAnswered = solved + Number(Boolean(feedback?.correct));
    return <Card hero>
      <Text style={localStyles.stepTitle}>Fehler üben</Text>
      <Text style={styles.muted}>Nur Fragen aus dieser Runde, die noch nicht richtig gelöst wurden.</Text>
      <View style={styles.quizHeader}>
        <Text style={styles.badge}>ÜBUNG {solved + 1} VON {practice.total}</Text>
        <Text style={styles.quizCount}>NOCH {practice.remaining.length}</Text>
      </View>
      <ProgressMeter current={practiceAnswered} total={practice.total} />
      <Text style={styles.text}>{practiceQuestion.prompt}</Text>
      {!feedback && practiceQuestion.options.map((option, index) => <Button key={`${index}:${option}`} secondary
        label={option} onPress={() => {
          if (answering.current) return;
          answering.current = true;
          const correct = isPracticeAnswerCorrect(practiceQuestion, index);
          setFeedback({
            correct,
            message: `${correct ? 'Richtig.' : 'Diese Antwort stimmt noch nicht.'} ${practiceQuestion.explanation} Übungsmodus: keine XP.`,
          });
        }} />)}
      {feedback && <>
        <QuizFeedback feedback={feedback} />
        <Button label={feedback.correct ? 'Weiter' : 'Noch einmal versuchen'} onPress={() => {
          if (!answering.current) return;
          answering.current = false;
          if (feedback.correct) {
            setPractice((current) => current
              ? { ...current, remaining: current.remaining.slice(1) }
              : current);
          }
          setFeedback(null);
        }} />
      </>}
      {feedback && <SourceFooter question={practiceQuestion} openSource={openSource} practice />}
    </Card>;
  }

  if (result) {
    const percentage = Math.round((result.correct / questions.length) * 100);
    const repeatCount = result.incorrectQuestionIds.length;
    const dueReviews = dueReviewCount.current;
    return <Card hero>
      <Text style={localStyles.summaryTitle}>{result.correct} richtig, {repeatCount} zum Wiederholen</Text>
      <View style={localStyles.resultRow}>
        <ResultStat value={`${percentage}%`} label="RICHTIG" />
        <ResultStat value={`+${result.earnedXp}`} label="XP DIESE RUNDE" />
      </View>
      {result.perfectRoundCompleted
        ? <View accessibilityRole="alert" style={styles.feedbackGood}>
          <Text style={styles.eyebrow}>PERFEKT</Text>
          <Text style={styles.text}>Alle Fragen wurden beim ersten Versuch richtig gelöst. Perfekte Runde für heute lokal gespeichert.</Text>
        </View>
        : <Text style={styles.muted}>Du kannst den Schritt direkt wiederholen. Bereits heute beantwortete Fragen geben dabei keine weiteren XP.</Text>}
      {lumiFeedbackEnabled && <View accessibilityLiveRegion="polite" style={styles.feedbackGood}>
        <Text style={styles.eyebrow}>LUMI</Text>
        <Text style={styles.text}>{lumiRoundFeedback({
          stepId: step.id, day: swissDay(now), correct: result.correct,
          total: questions.length, dueReviews,
        })}</Text>
      </View>}
      {result.incorrectQuestionIds.length > 0 && <Button label={`Fehler üben (${result.incorrectQuestionIds.length})`} onPress={() => {
        const remaining = questionsForReview(questions, result.incorrectQuestionIds);
        if (remaining.length === 0) return;
        answering.current = false;
        setFeedback(null);
        setPractice({ remaining, total: remaining.length });
      }} />}
      <Button secondary label="Ganze Runde neu starten" disabled={!learning.ready || learning.saving} onPress={restart} />
      <DetailsDisclosure title="Fragen und Quellen">
        <View style={localStyles.sourceList}>
          {questions.map((item, index) => <View key={item.id} style={localStyles.sourceItem}>
            <Text style={localStyles.sourceQuestion}>{index + 1}. {item.prompt}</Text>
            <Text style={styles.muted}>Quelle: {item.sources.map((source) => source.reference).join(', ')}</Text>
            {item.sources.map((source) => <Button key={`${item.id}:${source.url}`} compact secondary
              label={`${source.reference} öffnen`} onPress={() => { void openSource(source.url); }} />)}
          </View>)}
          <Text style={styles.muted}>Fachliche Prüfung ausstehend; die Quellenangaben sind keine religiöse Freigabe.</Text>
        </View>
      </DetailsDisclosure>
      <Text style={styles.muted}>Der Fortschritt zeigt dein beantwortetes Wissen in dieser App und bewertet keine Frömmigkeit.</Text>
    </Card>;
  }

  const answered = questionIndex + (feedback ? 1 : 0);
  return <Card hero>
    <Text style={localStyles.stepTitle}>{step.title}</Text>
    <Text style={styles.muted}>{step.description}</Text>
    <View style={styles.quizHeader}>
      <Text style={styles.badge}>FRAGE {questionIndex + 1} VON {questions.length}</Text>
      <Text style={styles.quizCount}>{correctCount} RICHTIG</Text>
    </View>
    <ProgressMeter current={answered} total={questions.length} />
    <Text style={styles.muted}>Für eine perfekte Runde müssen alle Fragen dieses Schritts am selben Schweizer Tag beim ersten Versuch richtig sein.</Text>
    {recommendation && <Text style={styles.notice}>{recommendation}</Text>}
    {learning.round?.failed && <Text style={styles.notice}>Heute ist in diesem Schritt keine perfekte Runde mehr möglich. Die Fragen bleiben normal lernbar.</Text>}
    <Text style={styles.text}>{question.prompt}</Text>
    {learning.saving && <Text accessibilityRole="alert" style={styles.notice}>Antwort wird gespeichert …</Text>}
    {!feedback && question.options.map((option, index) => <Button key={`${index}:${option}`} secondary
      disabled={!learning.ready || learning.saving} label={option} onPress={() => {
        if (answering.current) return;
        answering.current = true;
        void learning.answerRound(question, index).then((answer) => {
          if (!answer) { answering.current = false; return; }
          const nextIncorrect = answer.correct
            ? sessionResult.current.incorrectQuestionIds
            : [...sessionResult.current.incorrectQuestionIds, question.id];
          sessionResult.current = {
            correct: sessionResult.current.correct + Number(answer.correct),
            earnedXp: sessionResult.current.earnedXp + answer.awardedXp,
            perfectRoundCompleted: answer.perfectRoundCompleted || sessionResult.current.perfectRoundCompleted,
            incorrectQuestionIds: nextIncorrect,
          };
          setCorrectCount(sessionResult.current.correct);
          setFeedback({
            correct: answer.correct,
            message: answerFeedback(answer.correct, answer.alreadyAnswered, answer.awardedXp, question),
            reward: { previousXp: learning.progress.xp, xp: answer.progress.xp },
          });
        });
      }} />)}
    {feedback && <>
      <QuizFeedback feedback={feedback} />
      <Button label={questionIndex === questions.length - 1 ? 'Ergebnis ansehen' : 'Nächste Frage'} onPress={() => {
        if (!answering.current) return;
        answering.current = false;
        if (questionIndex === questions.length - 1) {
          setResult(sessionResult.current);
          return;
        }
        setQuestionIndex((value) => value + 1);
        setFeedback(null);
      }} />
    </>}
    {feedback && <SourceFooter question={question} openSource={openSource} />}
  </Card>;
}

function ResultStat({ value, label }: { readonly value: string; readonly label: string }) {
  const localStyles = useLocalStyles();
  return <View style={localStyles.resultStat}>
    <Text style={localStyles.resultValue}>{value}</Text>
    <Text style={localStyles.resultLabel}>{label}</Text>
  </View>;
}

const useLocalStyles = createThemedStyles((colors) => StyleSheet.create({
  stepTitle: { color: colors.text, fontSize: 20, lineHeight: 27, fontWeight: '700' },
  summaryTitle: { ...tokens.typography.display, color: colors.text, fontSize: 30, lineHeight: 36, letterSpacing: -0.7 },
  practiceSummaryTitle: { fontSize: 24, lineHeight: 30, letterSpacing: -0.35 },
  resultRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  resultStat: { flex: 1, minWidth: 120, borderWidth: 1, borderColor: colors.border, borderRadius: tokens.radii.lg,
    backgroundColor: colors.surface, paddingHorizontal: 14, paddingVertical: 16, gap: 4 },
  resultValue: { color: colors.accent, fontSize: 24, lineHeight: 29, fontWeight: '700', fontVariant: ['tabular-nums'] },
  resultLabel: { color: colors.muted, fontSize: 10, lineHeight: 14, fontWeight: '700', letterSpacing: 1 },
  sourceList: { gap: 12 },
  sourceItem: { gap: 7, paddingBottom: 12, borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderSoft },
  sourceQuestion: { color: colors.text, fontSize: 14, lineHeight: 21, fontWeight: '600' },
}));
