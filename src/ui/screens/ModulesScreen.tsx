import { useEffect, useMemo, useRef, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { MODULES } from '../../features/registry';
import type { ModuleId } from '../../features/registry';
import { QUESTIONS } from '../../features/learning/questions';
import { LEARNING_PATHS } from '../../features/learning/paths';
import type { LearningPathStep, QuizQuestion } from '../../features/learning/types';
import { activeStreak } from '../../features/gamification/progress';
import { achievementStates } from '../../engines/gamification/achievements';
import { dailyMissions } from '../../engines/gamification/dailyMissions';
import { dailyChallenge, swissDay } from '../../engines/learning/dailyChallenge';
import { pathProgress } from '../../engines/learning/learningPaths';
import { adaptiveQuestionsForRound } from '../../engines/learning/reviewSchedule';
import { summarizeReviewOutcomes } from '../../engines/learning/reviewOutcomeAnalysis';
import { KNOWLEDGE_CATEGORIES, KNOWLEDGE_SOURCES } from '../../features/knowledge/library';
import type { KnowledgeCategoryId } from '../../features/knowledge/types';
import { filterKnowledge } from '../../engines/knowledge/library';
import type { LearningApp } from '../../application/useLearning';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { CompanionSummary } from '../components/CompanionSummary';
import { CompanionStudio } from '../components/CompanionStudio';
import { AchievementCollection } from '../components/AchievementCollection';
import { DailyMissionBoard } from '../components/DailyMissionBoard';
import type { useCompanion } from '../../application/useCompanion';
import { PathQuizCard } from '../components/PathQuizCard';
import { DetailsDisclosure } from '../components/DetailsDisclosure';
import { answerFeedback, ProgressMeter, QuizFeedback, SourceFooter } from '../components/QuizShared';
import type { QuizFeedbackState } from '../components/QuizShared';
import { createThemedStyles, useTheme } from '../theme';
import { useResponsiveLayout } from '../layout';
import { MosquesScreen } from './MosquesScreen';
import type { useMosqueFavorites } from '../../application/useMosqueFavorites';
import type { UmmahApp } from '../../application/useUmmahApp';
import type { RamadanGoalsApp } from '../../application/useRamadanGoals';
import { RamadanScreen } from './RamadanScreen';
import { ModuleOverview } from './ModuleOverview';
import type { KnowledgeBookmarksApp } from '../../application/useKnowledgeBookmarks';

export function ModulesScreen({ learning, companion, mosqueFavorites, ramadanGoals, knowledgeBookmarks, app, onNavigate,
  initialModule = null, lumiFeedbackEnabled = true }: {
  learning: LearningApp;
  companion: ReturnType<typeof useCompanion>;
  mosqueFavorites: ReturnType<typeof useMosqueFavorites>;
  ramadanGoals: RamadanGoalsApp;
  knowledgeBookmarks: KnowledgeBookmarksApp;
  app: UmmahApp;
  onNavigate?: () => void;
  initialModule?: ModuleId | null;
  lumiFeedbackEnabled?: boolean;
}) {
  const { styles } = useTheme();
  const local = useLocalStyles();
  const { safeWidth } = useResponsiveLayout();
  const mobile = safeWidth <= 600;
  const [selected, setSelected] = useState<ModuleId | null>(initialModule);
  const [selectedStep, setSelectedStep] = useState<LearningPathStep | null>(null);
  const [roundQuestions, setRoundQuestions] = useState<readonly QuizQuestion[]>([]);
  const [roundSession, setRoundSession] = useState(0);
  const [linkError, setLinkError] = useState<string | null>(null);
  useEffect(() => { onNavigate?.(); }, [selected, selectedStep?.id, onNavigate]);
  const module = MODULES.find((item) => item.id === selected);
  const currentTime = app.now;
  const today = swissDay(currentTime);
  const challenge = useMemo(() => dailyChallenge(QUESTIONS, currentTime), [today]);
  const missions = useMemo(
    () => dailyMissions(learning.progress, QUESTIONS, currentTime),
    [learning.progress, today],
  );
  const stepQuestions = selectedStep ? roundQuestions : [];
  const achievements = useMemo(
    () => achievementStates(learning.progress, LEARNING_PATHS, QUESTIONS),
    [learning.progress],
  );
  const currentStreak = useMemo(
    () => activeStreak(learning.progress, today),
    [learning.progress, today],
  );
  const pathStates = useMemo(
    () => new Map(LEARNING_PATHS.map((path) => [path.id, pathProgress(path, QUESTIONS, learning.progress)])),
    [learning.progress],
  );
  const isLearningModule = selected === 'learning' || selected === 'gamification';

  async function openSource(url: string) {
    try { await Linking.openURL(url); setLinkError(null); }
    catch { setLinkError('Die Quelle konnte nicht geöffnet werden.'); }
  }

  function learningPathCard(path: (typeof LEARNING_PATHS)[number], horizontal: boolean) {
    const pathState = pathStates.get(path.id)!;
    return <View key={path.id} style={horizontal ? local.pathCardMobile : local.pathCardDesktop}>
      <Card>
        <Text style={styles.text}>{path.title}</Text>
        <Text style={styles.muted}>{path.description}</Text>
        <Text style={styles.badge}>{pathState.answered}/{pathState.total} · {pathState.percent}%{pathState.complete ? ' · fertig' : ''}</Text>
        {pathState.steps.map((stepState) => <Button key={stepState.step.id} secondary
          disabled={learning.saving}
          selected={selectedStep?.id === stepState.step.id}
          label={`${stepState.step.title} · ${stepState.answered}/${stepState.total}${stepState.complete ? ' · fertig' : ''}`}
          onPress={() => {
            const source = QUESTIONS.filter((item) => item.category === stepState.step.category);
            const questions = adaptiveQuestionsForRound(source, learning.progress.reviewStates, currentTime, 5);
            if (!learning.beginRound(stepState.step.id, questions)) return;
            setRoundQuestions(questions);
            setSelectedStep(stepState.step); setRoundSession((value) => value + 1);
          }} />)}
      </Card>
    </View>;
  }

  if (!module) return <>
    <ModuleOverview learning={learning} companion={companion} onOpen={(id) => {
      setSelected(id); setSelectedStep(null); setRoundSession(0); setLinkError(null);
    }} />
  </>;

  return <>
    <Button compact secondary label="Zurück" onPress={() => setSelected(null)} />
    <Text maxFontSizeMultiplier={1.1} style={styles.title}>{module.title}</Text>
    {module.status === 'Modul vorbereitet' && <Text style={styles.muted}>{module.summary}</Text>}
    {selected === 'mosques' && <MosquesScreen favorites={mosqueFavorites} />}
    {selected === 'ramadan' && <RamadanScreen app={app} goals={ramadanGoals} openSource={openSource} />}
    {linkError && <Text style={styles.notice}>{linkError}</Text>}
    {isLearningModule && learning.loadState !== 'ready' && <Card>
      <Text style={styles.eyebrow}>{learning.loadState === 'loading' ? 'LERNFORTSCHRITT WIRD GELADEN' : 'LERNFORTSCHRITT GESPERRT'}</Text>
      <Text accessibilityRole="alert" style={learning.loadState === 'error' ? styles.notice : styles.muted}>
        {learning.loadState === 'loading'
          ? 'Deine lokal gespeicherten Lerndaten werden geprüft.'
          : learning.error}
      </Text>
      {learning.loadState === 'error' && <Button label="Laden erneut versuchen"
        onPress={() => { void learning.retryLoad(); }} />}
    </Card>}
    {isLearningModule && learning.loadState === 'ready' && learning.error
      && <Text accessibilityRole="alert" style={styles.notice}>{learning.error}</Text>}
    {selected === 'gamification' && learning.ready && <CompanionStudio companion={companion}
      xp={learning.progress.xp} onLearn={() => { setSelected('learning'); setSelectedStep(null); }}
      activity={<DailyMissionBoard key={today} state={missions} collapsible disabled={learning.saving}
        onLearn={() => { setSelected('learning'); setSelectedStep(null); }} />} />}
    {selected === 'learning' && learning.ready && !selectedStep && <CompanionSummary companion={companion}
      xp={learning.progress.xp} onOpen={() => setSelected('gamification')} />}
    {isLearningModule && learning.ready && (selected !== 'learning' || !selectedStep) && <View style={{ gap: 7 }}>
      <View style={styles.row}>
        <Text style={styles.muted}>{learning.progress.correctAnswers} von {learning.progress.totalAnswers} richtig</Text>
        <Text style={styles.badge}>{currentStreak} {currentStreak === 1 ? 'LERNTAG' : 'LERNTAGE'}</Text>
      </View>
      <Text style={styles.progressLabel}>Lern-XP misst Wissen, nicht Frömmigkeit.</Text>
    </View>}
    {learning.ready && selected === 'gamification' && <AchievementCollection states={achievements} />}
    {learning.ready && selected === 'learning' && !selectedStep && <DailyMissionBoard key={today} state={missions} collapsible />}
    {learning.ready && selected === 'learning' && selectedStep && stepQuestions.length > 0 ? <>
      <Button secondary label="Zurück zu den Lernpfaden" onPress={() => setSelectedStep(null)} />
      <PathQuizCard key={`${selectedStep.id}:${roundSession}`}
        step={selectedStep} questions={stepQuestions} learning={learning} now={currentTime}
        openSource={openSource} lumiFeedbackEnabled={lumiFeedbackEnabled} />
    </> : learning.ready && selected === 'learning' && <>
      <QuizCard key={`${today}:${challenge.id}`} eyebrow="Frage des Tages" question={challenge}
        learning={learning} openSource={openSource} />
      <Text accessibilityRole="header" style={styles.text}>Lernpfade</Text>
      {mobile ? <ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator={false}
        accessibilityLabel="Lernpfade, horizontal wischbar" contentContainerStyle={local.pathRail}>
        {LEARNING_PATHS.map((path) => learningPathCard(path, true))}
      </ScrollView> : LEARNING_PATHS.map((path) => learningPathCard(path, false))}
    </>}
    {selected === 'learning' && learning.ready && <Card>
      <DetailsDisclosure title="Lokale Wiederholungsauswertung">
        <Text style={styles.text}>{summarizeReviewOutcomes(learning.progress.reviewOutcomeStats).description}</Text>
        <Text style={styles.muted}>Gezählt wird nur die erste gespeicherte Antwort an einem späteren Schweizer Tag nach dem unmittelbar vorherigen Fehler. Sofortübungen zählen nicht. Da die Auswahl mit einer falschen Antwort beginnt, ist dies kein Vorher-Nachher- oder Wirksamkeitsnachweis.</Text>
      </DetailsDisclosure>
    </Card>}
    {selected === 'knowledge' && <KnowledgeLibrary bookmarks={knowledgeBookmarks} openSource={openSource} />}
    {module.status === 'Modul vorbereitet' && <Card>
      <Text style={styles.text}>Das ist geplant</Text>
      {module.requirements.map((requirement) => <Text key={requirement} style={styles.muted}>• {requirement}</Text>)}
      <Text style={styles.muted}>Noch nicht verfügbar.</Text>
    </Card>}
  </>;
}

function KnowledgeLibrary({ bookmarks, openSource }: {
  bookmarks: KnowledgeBookmarksApp;
  openSource: (url: string) => Promise<void>;
}) {
  const { colors, styles } = useTheme();
  const local = useLocalStyles();
  const { safeWidth } = useResponsiveLayout();
  const mobile = safeWidth <= 600;
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<KnowledgeCategoryId | null>(null);
  const [bookmarksOnly, setBookmarksOnly] = useState(false);
  const entries = useMemo(() => filterKnowledge(KNOWLEDGE_SOURCES, {
    query: search, category, bookmarksOnly, bookmarkIds: bookmarks.ids,
  }), [search, category, bookmarksOnly, bookmarks.ids]);

  return <>
    <Card>
      <TextInput accessibilityLabel="Wissensquellen suchen" placeholder="Quran, Ramadan, Wudu …"
        placeholderTextColor={colors.muted} value={search} onChangeText={setSearch} style={styles.input} />
      {mobile ? <ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator={false}
        accessibilityLabel="Wissenskategorien, horizontal wischbar" contentContainerStyle={local.categoryRail}>
        <Button compact secondary selected={category === null} label="Alle"
          onPress={() => setCategory(null)} />
        {KNOWLEDGE_CATEGORIES.map((item) => <Button key={item.id} compact secondary
          selected={category === item.id} label={item.label}
          onPress={() => setCategory(item.id)} />)}
      </ScrollView> : <View style={styles.wrap}>
        <Button compact secondary selected={category === null} label="Alle"
          onPress={() => setCategory(null)} />
        {KNOWLEDGE_CATEGORIES.map((item) => <Button key={item.id} compact secondary
          selected={category === item.id} label={item.label}
          onPress={() => setCategory(item.id)} />)}
      </View>}
      <Button compact secondary selected={bookmarksOnly} label="Nur Lesezeichen"
        disabled={!bookmarks.ready} onPress={() => setBookmarksOnly((current) => !current)} />
      {bookmarks.loadState === 'loading'
        && <Text accessibilityLiveRegion="polite" style={styles.muted}>Lesezeichen werden geladen …</Text>}
      {bookmarks.loadState === 'error' && <>
        <Text accessibilityRole="alert" style={styles.notice}>{bookmarks.error}</Text>
        <Button compact secondary label="Lesezeichen erneut laden"
          onPress={() => { void bookmarks.retryLoad(); }} />
      </>}
      {bookmarks.loadState === 'ready' && bookmarks.error
        && <Text accessibilityRole="alert" style={styles.notice}>{bookmarks.error}</Text>}
    </Card>
    {entries.map((entry) => {
      const bookmarked = bookmarks.ids.includes(entry.id);
      return <Card key={entry.id}>
        <View style={styles.row}>
          <Text style={styles.text}>{entry.title}</Text>
          <Text style={styles.badge}>VERSION {entry.contentVersion}</Text>
        </View>
        <Text numberOfLines={3} style={styles.muted}>{entry.summary}</Text>
        <Text style={styles.notice}>Fachliche Prüfung ausstehend.</Text>
        <View style={styles.wrap}>
          {entry.topics.map((topic) => <Text key={topic} style={styles.badge}>{topic}</Text>)}
        </View>
        <Button secondary label={`Quelle lesen: ${entry.source.label}`}
          onPress={() => { void openSource(entry.source.url); }} />
        <Button secondary selected={bookmarked}
          disabled={!bookmarks.ready || bookmarks.saving}
          label={bookmarks.loadState === 'loading'
            ? 'Lesezeichen werden geladen …'
            : bookmarks.loadState === 'error'
              ? 'Lesezeichen derzeit gesperrt'
              : bookmarked ? 'Lesezeichen entfernen' : 'Als Lesezeichen speichern'}
          onPress={() => { void bookmarks.toggle(entry.id); }} />
      </Card>;
    })}
    {entries.length === 0 && <Card><Text style={styles.muted}>Keine Quelle für diese Auswahl gefunden.</Text></Card>}
  </>;
}

const useLocalStyles = createThemedStyles(() => StyleSheet.create({
  pathRail: { gap: 12, paddingRight: 38 },
  pathCardMobile: { width: 274 },
  pathCardDesktop: { width: '100%' },
  categoryRail: { gap: 8, paddingRight: 30 },
}));

function QuizCard({ eyebrow, question, learning, openSource }: {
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

