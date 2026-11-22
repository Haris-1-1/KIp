import { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import type { LearningApp } from '../../application/useLearning';
import type { QuizQuestion } from '../../features/learning/types';
import { Button } from './Button';
import { Card } from './Card';
import { answerFeedback, ProgressMeter, QuizFeedback, SourceFooter } from './QuizShared';
import type { QuizFeedbackState } from './QuizShared';
import { useTheme } from '../theme';

export function QuizCard({ eyebrow, question, learning, openSource }: {
  eyebrow: string;
  question: QuizQuestion;
  learning: LearningApp;
  openSource: (url: string) => Promise<void>;
}) {
  const { styles } = useTheme();
  const answering = useRef(false);
  const [feedback, setFeedback] = useState<QuizFeedbackState | null>(null);
  return <Card hero>
    <View style={styles.quizHeader}>
      <Text style={styles.eyebrow}>{eyebrow}</Text>
      <Text style={styles.quizCount}>MAX. +10 XP</Text>
    </View>
    <ProgressMeter current={feedback ? 1 : 0} total={1} />
    <Text style={styles.text}>{question.prompt}</Text>
    {learning.saving && <Text accessibilityRole="alert" style={styles.notice}>Antwort wird gespeichert …</Text>}
    {!feedback && question.options.map((option, index) => <Button key={option} secondary
      disabled={!learning.ready || learning.saving} label={option} onPress={() => {
        if (answering.current) return;
        answering.current = true;
        void learning.answer(question, index).then((result) => {
          if (!result) { answering.current = false; return; }
          setFeedback({ correct: result.correct,
            message: answerFeedback(result.correct, result.alreadyAnswered, result.awardedXp, question),
            reward: { previousXp: learning.progress.xp, xp: result.progress.xp } });
        });
      }} />)}
    {feedback && <QuizFeedback feedback={feedback} />}
    <SourceFooter question={question} openSource={openSource} />
    <Text style={styles.progressLabel}>Neue Challenge ab Mitternacht · Europe/Zurich</Text>
  </Card>;
}
