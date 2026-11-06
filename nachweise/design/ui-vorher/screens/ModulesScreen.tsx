import { useState } from 'react';
import { Linking, Text, TextInput, View } from 'react-native';
import { MODULES } from '../../features/registry';
import type { ModuleId } from '../../features/registry';
import { QUESTIONS } from '../../features/learning/questions';
import { LEARNING_PATHS } from '../../features/learning/paths';
import type { LearningPathStep, QuizQuestion } from '../../features/learning/types';
import { activeStreak } from '../../features/gamification/progress';
import { achievementStates } from '../../engines/gamification/achievements';
import { learningLightForXp } from '../../engines/gamification/learningLight';
import { dailyChallenge, swissDay } from '../../engines/learning/dailyChallenge';
import { pathProgress } from '../../engines/learning/learningPaths';
import { searchKnowledge } from '../../features/knowledge/library';
import type { LearningApp } from '../../application/useLearning';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { LearningLight } from '../components/LearningLight';
import { PathQuizCard } from '../components/PathQuizCard';
import { answerFeedback, ProgressMeter, QuizFeedback, SourceFooter } from '../components/QuizShared';
import type { QuizFeedbackState } from '../components/QuizShared';
import { colors, styles } from '../theme';
import { MosquesScreen } from './MosquesScreen';
import type { useMosqueFavorites } from '../../application/useMosqueFavorites';
import type { UmmahApp } from '../../application/useUmmahApp';
import { RamadanScreen } from './RamadanScreen';

export function ModulesScreen({ learning, mosqueFavorites, app }: { learning: LearningApp; mosqueFavorites: ReturnType<typeof useMosqueFavorites>; app: UmmahApp }) {
  const [selected, setSelected] = useState<ModuleId | null>(null);
  const [selectedStep, setSelectedStep] = useState<LearningPathStep | null>(null);
  const [roundSession, setRoundSession] = useState(0);
  const [search, setSearch] = useState('');
  const [linkError, setLinkError] = useState<string | null>(null);
  const module = MODULES.find((item) => item.id === selected);
  const currentTime = Date.now();
  const today = swissDay(currentTime);
  const challenge = dailyChallenge(QUESTIONS, currentTime);
  const stepQuestions = selectedStep
    ? QUESTIONS.filter((item) => item.category === selectedStep.category)
    : [];
  const achievements = achievementStates(learning.progress, LEARNING_PATHS, QUESTIONS);
  const learningLight = learningLightForXp(learning.progress.xp);
  const currentStreak = activeStreak(learning.progress, today);

  async function openSource(url: string) {
    try { await Linking.openURL(url); setLinkError(null); }
    catch { setLinkError('Die Quelle konnte nicht geöffnet werden.'); }
  }

  if (!module) return <>
    <Text style={styles.title}>Dein Ummah-Alltag.</Text>
    <Text style={styles.muted}>Die aktive App-Vision. Für den Start in der Schweiz und zuerst auf iPhone.</Text>
    {MODULES.map((item) => <Card key={item.id}>
      <Text style={styles.eyebrow}>{item.category} · {item.status.toUpperCase()}</Text>
      <Text style={styles.text}>{item.title}</Text>
      <Text style={styles.muted}>{item.summary}</Text>
      <Button secondary label={`${item.title} öffnen`} onPress={() => {
        setSelected(item.id); setSelectedStep(null); setRoundSession(0);
      }} />
    </Card>)}
  </>;

  return <>
    <Button secondary label="Zur Modulübersicht" onPress={() => setSelected(null)} />
    <Text style={styles.title}>{module.title}</Text>
    <Text style={styles.muted}>{module.summary}</Text>
    {selected === 'mosques' && <MosquesScreen favorites={mosqueFavorites} />}
    {selected === 'ramadan' && <RamadanScreen app={app} openSource={openSource} />}
    {learning.error && <Text style={styles.notice}>{learning.error}</Text>}
    {linkError && <Text style={styles.notice}>{linkError}</Text>}
    {(selected === 'learning' || selected === 'gamification') && <Card hero>
      <LearningLight state={learningLight} />
      <View style={styles.divider} />
      <View style={styles.row}>
        <Text style={styles.heroTitle}>{learning.progress.xp} XP</Text>
        <Text style={styles.badge}>{currentStreak} {currentStreak === 1 ? 'TAG' : 'TAGE'}</Text>
      </View>
      <Text style={styles.muted}>{learning.progress.correctAnswers} von {learning.progress.totalAnswers} Antworten richtig. Lernfortschritt bewertet Wissen, keine Frömmigkeit.</Text>
    </Card>}
    {(selected === 'gamification' || (selected === 'learning' && !selectedStep)) && <AchievementList states={achievements} />}
    {selected === 'learning' && selectedStep && stepQuestions.length > 0 ? <>
      <Button secondary label="Zurück zu den Lernpfaden" onPress={() => setSelectedStep(null)} />
      <PathQuizCard key={`${selectedStep.id}:${roundSession}`}
        step={selectedStep} questions={stepQuestions} learning={learning} openSource={openSource} />
    </> : selected === 'learning' && <>
      <QuizCard key={`${today}:${challenge.id}`} eyebrow="TÄGLICHE CHALLENGE" question={challenge}
        learning={learning} openSource={openSource} />
      <Text style={styles.eyebrow}>LERNPFADE</Text>
      {LEARNING_PATHS.map((path) => {
        const pathState = pathProgress(path, QUESTIONS, learning.progress);
        return <Card key={path.id}>
          <Text style={styles.text}>{path.title}</Text>
          <Text style={styles.muted}>{path.description}</Text>
          <Text style={styles.badge}>{pathState.answered}/{pathState.total} beantwortet · {pathState.percent}%{pathState.complete ? ' · abgeschlossen' : ''}</Text>
          {pathState.steps.map((stepState) => <Button key={stepState.step.id} secondary
            selected={selectedStep?.id === stepState.step.id}
            label={`${stepState.step.title} · ${stepState.answered}/${stepState.total}${stepState.complete ? ' · abgeschlossen' : ''}`}
            onPress={() => {
              const questions = QUESTIONS.filter((item) => item.category === stepState.step.category);
              learning.beginRound(stepState.step.id, questions);
              setSelectedStep(stepState.step); setRoundSession((value) => value + 1);
            }} />)}
        </Card>;
      })}
    </>}
    {selected === 'knowledge' && <Card>
      <TextInput accessibilityLabel="Wissensquellen suchen" placeholder="Quran, Ramadan, Wudu …"
        placeholderTextColor={colors.muted} value={search} onChangeText={setSearch} style={styles.input} />
      {searchKnowledge(search).map((source) => <View key={source.id} style={{ gap: 8 }}>
        <Text style={styles.text}>{source.title}</Text>
        <Button secondary label="Quelle lesen" onPress={() => { void openSource(source.url); }} />
      </View>)}
      {searchKnowledge(search).length === 0 && <Text style={styles.muted}>Keine Quelle gefunden.</Text>}
    </Card>}
    {selected !== 'mosques' && selected !== 'ramadan' && <Card>
      <Text style={styles.eyebrow}>VOLLSTÄNDIGER FUNKTIONSUMFANG</Text>
      {module.requirements.map((requirement) => <Text key={requirement} style={styles.muted}>• {requirement}</Text>)}
      <Text style={styles.muted}>Stand: {module.status}. Die oben aufgeführten Funktionen werden in diesem eigenen Modul umgesetzt.</Text>
    </Card>}
  </>;
}

function AchievementList({ states }: { states: ReturnType<typeof achievementStates> }) {
  return <Card>
    <Text style={styles.eyebrow}>ACHIEVEMENTS · LERNEN</Text>
    {states.map((state) => <View key={state.achievement.id} style={{ gap: 4 }}>
      <Text style={styles.text}>{state.unlocked ? '✓ ' : ''}{state.achievement.title}</Text>
      <Text style={styles.muted}>{state.achievement.description} · {state.current}/{state.target}</Text>
    </View>)}
    <Text style={styles.muted}>Achievements bewerten ausschließlich beantwortetes Wissen und Lernaktivität in dieser App, niemals Frömmigkeit.</Text>
  </Card>;
}

function QuizCard({ eyebrow, question, learning, openSource }: {
  eyebrow: string;
  question: QuizQuestion;
  learning: LearningApp;
  openSource: (url: string) => Promise<void>;
}) {
  const [feedback, setFeedback] = useState<QuizFeedbackState | null>(null);
  return <Card hero>
    <View style={styles.quizHeader}>
      <Text style={styles.eyebrow}>{eyebrow}</Text>
      <Text style={styles.quizCount}>MAX. +10 XP</Text>
    </View>
    <ProgressMeter current={feedback ? 1 : 0} total={1} />
    <Text style={styles.text}>{question.prompt}</Text>
    {!feedback && question.options.map((option, index) => <Button key={option} secondary
      disabled={!learning.ready} label={option} onPress={() => {
        const result = learning.answer(question, index);
        if (result) setFeedback({ correct: result.correct,
          message: answerFeedback(result.correct, result.alreadyAnswered, result.awardedXp, question) });
      }} />)}
    {feedback && <QuizFeedback feedback={feedback} />}
    <SourceFooter question={question} openSource={openSource} />
    <Text style={styles.muted}>Die Auswahl bleibt am selben Schweizer Kalendertag gleich und wechselt nach Mitternacht in Europe/Zurich.</Text>
  </Card>;
}

