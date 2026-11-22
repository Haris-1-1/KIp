import { useEffect, useMemo, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { MODULES } from '../../features/registry';
import type { ModuleId } from '../../features/registry';
import { QUESTIONS } from '../../features/learning/questions';
import { LEARNING_PATHS } from '../../features/learning/paths';
import type { LearningPath, LearningPathStep, QuizQuestion } from '../../features/learning/types';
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
import { QuizCard } from '../components/QuizCard';
import { LearningPathRow } from '../components/LearningPathRow';
import { ProgressMeter } from '../components/QuizShared';
import { createThemedStyles, useTheme } from '../theme';
import { useResponsiveLayout } from '../layout';
import { MosquesScreen } from './MosquesScreen';
import type { useMosqueFavorites } from '../../application/useMosqueFavorites';
import type { UmmahApp } from '../../application/useUmmahApp';
import type { RamadanGoalsApp } from '../../application/useRamadanGoals';
import { RamadanScreen } from './RamadanScreen';
import { ModuleOverview } from './ModuleOverview';
import type { KnowledgeBookmarksApp } from '../../application/useKnowledgeBookmarks';
import { openExternalLink } from '../../platform/externalLinks';

type LearningView = 'home' | 'path' | 'goals' | 'daily';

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
  const [selected, setSelected] = useState<ModuleId | null>(initialModule);
  const [selectedStep, setSelectedStep] = useState<LearningPathStep | null>(null);
  const [selectedPathId, setSelectedPathId] = useState<string | null>(null);
  const [learningView, setLearningView] = useState<LearningView>('home');
  const [roundQuestions, setRoundQuestions] = useState<readonly QuizQuestion[]>([]);
  const [roundSession, setRoundSession] = useState(0);
  const [linkError, setLinkError] = useState<string | null>(null);
  useEffect(() => { onNavigate?.(); }, [selected, selectedStep?.id, selectedPathId, learningView, onNavigate]);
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
  const selectedPath = LEARNING_PATHS.find((path) => path.id === selectedPathId) ?? null;
  const isLearningModule = selected === 'learning' || selected === 'gamification';
  const quickStep = useMemo<LearningPathStep>(() => ({
    id: 'schnell-lernen', title: 'Schnell lernen',
    description: 'Eine kurze Runde mit einer Frage.',
    category: 'Grundlagen',
  }), []);
  const quickQuestions = useMemo(
    () => adaptiveQuestionsForRound(QUESTIONS, learning.progress.reviewStates, currentTime, 1),
    [learning.progress.reviewStates, today],
  );
  const quickReady = quickQuestions.length > 0;
  const continuePath = useMemo(() => {
    for (const path of LEARNING_PATHS) {
      const state = pathStates.get(path.id);
      if (!state || state.complete) continue;
      const stepState = state.steps.find((step) => !step.complete);
      if (stepState) return { path, stepState, pathState: state };
    }
    return null;
  }, [pathStates]);

  async function openSource(url: string) {
    const result = await openExternalLink(url, Linking.openURL);
    setLinkError(result.ok
      ? null
      : result.reason === 'not-allowed'
        ? 'Dieser externe Link ist nicht als erwartete öffentliche HTTPS-Quelle freigegeben.'
        : 'Die externe Quelle konnte nicht geöffnet werden. Bitte versuche es erneut.');
  }

  function startQuickRound() {
    if (!quickReady || learning.saving) return;
    if (!learning.beginRound(quickStep.id, quickQuestions)) return;
    setRoundQuestions(quickQuestions);
    setSelectedStep(quickStep);
    setRoundSession((value) => value + 1);
    setSelectedPathId(null);
    setSelected('learning');
  }

  function startContinuePath() {
    if (learning.saving) return;
    setSelectedPathId(null);
    setSelectedStep(null);
    setLearningView('path');
  }

  function startPathStep(pathId: string, step: LearningPathStep) {
    if (learning.saving) return;
    const source = QUESTIONS.filter((item) => item.category === step.category);
    const questions = adaptiveQuestionsForRound(source, learning.progress.reviewStates, currentTime, 5);
    if (!learning.beginRound(step.id, questions)) return;
    setRoundQuestions(questions);
    setSelectedPathId(pathId);
    setSelectedStep(step);
    setRoundSession((value) => value + 1);
  }

  function openLearningPath(pathId: string) {
    setSelectedPathId(pathId);
    setSelectedStep(null);
    setLearningView('path');
  }

  function leaveCurrentLearningView() {
    if (selectedStep) {
      setSelectedStep(null);
      setRoundQuestions([]);
      setLearningView(selectedPathId ? 'path' : 'home');
      return;
    }
    if (learningView === 'daily') {
      setLearningView('goals');
      return;
    }
    if (learningView !== 'home') {
      setLearningView('home');
      setSelectedPathId(null);
      return;
    }
    setSelected(null);
  }

  function openMission(id: 'challenge' | 'explore' | 'variety') {
    if (id === 'challenge') {
      setLearningView('daily');
      return;
    }
    if (id === 'explore' || !continuePath) {
      startQuickRound();
      return;
    }
    startContinuePath();
  }

  if (!module) return <>
    <ModuleOverview learning={learning} companion={companion} onOpen={(id) => {
      setSelected(id); setSelectedStep(null); setSelectedPathId(null); setLearningView('home');
      setRoundSession(0); setLinkError(null);
    }} />
  </>;

  const screenTitle = selected === 'learning'
    ? selectedStep?.id === quickStep.id
      ? 'Schnell lernen'
      : selectedStep
        ? 'Lernrunde'
        : learningView === 'path'
          ? 'Lernpfad'
          : learningView === 'goals'
            ? 'Tagesziele'
            : learningView === 'daily'
              ? 'Frage des Tages'
              : module.title
    : module.title;

  return <>
    <Button compact secondary label="Zurück" onPress={selected === 'learning'
      ? leaveCurrentLearningView
      : () => setSelected(null)} />
    <Text maxFontSizeMultiplier={1.1} style={styles.title}>{screenTitle}</Text>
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
    {selected === 'learning' && learning.ready && !selectedStep && learningView === 'home' && <CompanionSummary companion={companion}
      xp={learning.progress.xp} onOpen={() => setSelected('gamification')} />}
    {isLearningModule && learning.ready && (selected !== 'learning'
      || (!selectedStep && learningView === 'home')) && <View style={{ gap: 7 }}>
      <View style={styles.row}>
        <Text style={styles.muted}>{learning.progress.correctAnswers} von {learning.progress.totalAnswers} richtig</Text>
        <Text style={styles.badge}>{currentStreak} {currentStreak === 1 ? 'LERNTAG' : 'LERNTAGE'}</Text>
      </View>
      <Text style={styles.progressLabel}>Lern-XP misst Wissen, nicht Frömmigkeit.</Text>
    </View>}
    {learning.ready && selected === 'gamification' && <AchievementCollection states={achievements} />}
    {learning.ready && selected === 'learning' && selectedStep && stepQuestions.length > 0 ? <>
      <PathQuizCard key={`${selectedStep.id}:${roundSession}`}
        step={selectedStep} questions={stepQuestions} learning={learning} now={currentTime}
        openSource={openSource} lumiFeedbackEnabled={lumiFeedbackEnabled} />
    </> : learning.ready && selected === 'learning' && learningView === 'path' && selectedPath ? <>
      <LearningPathPanel path={selectedPath} state={pathStates.get(selectedPath.id)!}
        saving={learning.saving} onStartStep={startPathStep}
        onDaily={() => setLearningView('daily')} />
    </> : learning.ready && selected === 'learning' && learningView === 'path' ? <>
      <LearningPathOverview pathStates={pathStates} saving={learning.saving} onOpen={openLearningPath} />
    </> : learning.ready && selected === 'learning' && learningView === 'goals' ? <>
      <DailyGoalsPanel state={missions} disabled={learning.saving}
        onOpenMission={openMission} onStart={() => setLearningView('daily')} />
    </> : learning.ready && selected === 'learning' && learningView === 'daily' ? <>
      <QuizCard key={`${today}:${challenge.id}`} eyebrow="Frage des Tages" question={challenge}
        learning={learning} openSource={openSource} />
    </> : learning.ready && selected === 'learning' && <View style={local.pathList}>
      <LearningPathRow title="Schnell lernen" subtitle="1 Frage · ca. 2 Min" symbol="01"
        disabled={!quickReady || learning.saving} onPress={startQuickRound} />
      <LearningPathRow title="Lernpfad fortsetzen"
        subtitle={continuePath
          ? `${continuePath.path.title} · ${continuePath.pathState.answered}/${continuePath.pathState.total} beantwortet`
          : 'Alle vorhandenen Lernpfade ansehen'}
        symbol="02" disabled={learning.saving} onPress={startContinuePath} />
      <LearningPathRow title="Tagesziele"
        subtitle={`${missions.completedCount} von ${missions.totalCount} geschafft`}
        symbol="03" disabled={learning.saving} onPress={() => setLearningView('goals')} />
      <LearningPathRow title="Frage des Tages" subtitle="Heutige Challenge · ca. 2 Min" symbol="?"
        disabled={learning.saving} last onPress={() => setLearningView('daily')} />
    </View>}
    {selected === 'learning' && learning.ready && !selectedStep
      && learningView === 'path' && <Card>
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

function LearningPathOverview({ pathStates, saving, onOpen }: {
  pathStates: ReadonlyMap<string, ReturnType<typeof pathProgress>>;
  saving: boolean;
  onOpen: (pathId: string) => void;
}) {
  const local = useLocalStyles();
  return <View style={local.pathList}>{LEARNING_PATHS.map((path, index) => {
    const state = pathStates.get(path.id)!;
    const completedSteps = state.steps.filter((step) => step.complete).length;
    return <LearningPathRow key={path.id} title={path.title}
      subtitle={`${completedSteps} von ${state.steps.length} Lektionen · ${state.percent}% beantwortet`}
      symbol={String(index + 1).padStart(2, '0')} disabled={saving}
      last={index === LEARNING_PATHS.length - 1} onPress={() => onOpen(path.id)} />;
  })}</View>;
}

function LearningPathPanel({ path, state, saving, onStartStep, onDaily }: {
  path: LearningPath;
  state: ReturnType<typeof pathProgress>;
  saving: boolean;
  onStartStep: (pathId: string, step: LearningPathStep) => void;
  onDaily: () => void;
}) {
  const { styles } = useTheme();
  const local = useLocalStyles();
  const completedSteps = state.steps.filter((step) => step.complete).length;
  return <>
    <View style={local.pathHero}>
      <View accessible={false} style={local.pathHeroSymbol}>
        <View style={local.pathHeroBookLeft} />
        <View style={local.pathHeroBookRight} />
        <View style={local.pathHeroMoon} />
      </View>
      <View style={local.pathHeroCopy}>
        <Text style={local.pathHeroTitle}>{path.title}</Text>
        <Text style={styles.muted}>{path.description}</Text>
        <ProgressMeter current={completedSteps} total={state.steps.length} label={`${path.title}, Lernfortschritt`} />
        <Text style={local.pathHeroProgress}>{completedSteps} von {state.steps.length} Lektionen</Text>
      </View>
    </View>
    <View style={local.pathList}>
      {state.steps.map((stepState, index) => <LearningPathRow key={stepState.step.id}
        title={stepState.step.title}
        subtitle={stepState.complete
          ? 'Abgeschlossen'
          : stepState.answered > 0
            ? `${stepState.answered} von ${stepState.total} Fragen beantwortet`
            : 'Noch offen'}
        symbol={stepState.complete ? '✓' : String(index + 1).padStart(2, '0')}
        disabled={saving} onPress={() => onStartStep(path.id, stepState.step)} />)}
      <LearningPathRow title="Frage des Tages" subtitle="Eine Frage · ca. 2 Min"
        symbol="?" disabled={saving} last onPress={onDaily} />
    </View>
  </>;
}

function DailyGoalsPanel({ state, disabled, onOpenMission, onStart }: {
  state: ReturnType<typeof dailyMissions>;
  disabled: boolean;
  onOpenMission: (id: 'challenge' | 'explore' | 'variety') => void;
  onStart: () => void;
}) {
  const { styles } = useTheme();
  const local = useLocalStyles();
  const date = state.day.split('-').reverse().join('.');
  const missionSymbols = { challenge: '01', explore: '02', variety: '03' } as const;
  return <>
    <View style={local.goalsHero}>
      <View accessible={false} style={local.goalsTarget}>
        <View style={local.goalsTargetRing}><View style={local.goalsTargetCore} /></View>
      </View>
      <View style={local.goalsHeroCopy}>
        <Text style={local.goalsDate}>Heute, {date}</Text>
        <Text style={styles.badge}>{state.completedCount} / {state.totalCount} geschafft</Text>
        <ProgressMeter current={state.completedCount} total={state.totalCount} label="Tagesziele" />
      </View>
    </View>
    <View style={local.pathList}>{state.missions.map((mission, index) => <LearningPathRow
      key={mission.id} title={mission.title}
      subtitle={mission.complete ? 'Geschafft' : `${mission.current} / ${mission.target} · ${mission.description}`}
      symbol={mission.complete ? '✓' : missionSymbols[mission.id]}
      disabled={disabled} last={index === state.missions.length - 1}
      onPress={() => onOpenMission(mission.id)} />)}</View>
    <View style={local.goalsMotivation}>
      <View accessible={false} style={local.sprout}>
        <View style={local.sproutStem} />
        <View style={local.sproutLeafLeft} />
        <View style={local.sproutLeafRight} />
      </View>
      <View style={local.goalsMotivationCopy}>
        <Text style={local.goalsMotivationText}>{state.allComplete
          ? 'Deine Tagesziele sind geschafft.'
          : 'Kleine Schritte bringen Beständigkeit.'}</Text>
        {!state.allComplete && <Button compact label="Jetzt starten" disabled={disabled} onPress={onStart} />}
      </View>
    </View>
    <Text style={styles.progressLabel}>Tagesziele geben keine Bonus-XP und wechseln um Mitternacht in Europe/Zurich.</Text>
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

const useLocalStyles = createThemedStyles((colors) => StyleSheet.create({
  pathList: { width: '100%' },
  pathHero: { flexDirection: 'row', alignItems: 'center', gap: 16, borderRadius: 28,
    backgroundColor: colors.hero, padding: 18 },
  pathHeroSymbol: { width: 104, height: 104, flexShrink: 0, borderRadius: 26,
    backgroundColor: colors.illustrationFront, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  pathHeroBookLeft: { position: 'absolute', left: 20, bottom: 23, width: 34, height: 35,
    borderWidth: 3, borderColor: colors.accentInk, borderTopLeftRadius: 13, borderBottomRightRadius: 8,
    transform: [{ rotate: '7deg' }] },
  pathHeroBookRight: { position: 'absolute', right: 20, bottom: 23, width: 34, height: 35,
    borderWidth: 3, borderColor: colors.accentInk, borderTopRightRadius: 13, borderBottomLeftRadius: 8,
    transform: [{ rotate: '-7deg' }] },
  pathHeroMoon: { position: 'absolute', top: 18, width: 25, height: 25, borderRadius: 13,
    borderLeftWidth: 7, borderLeftColor: colors.gold, transform: [{ rotate: '-25deg' }] },
  pathHeroCopy: { flex: 1, minWidth: 0, gap: 8 },
  pathHeroTitle: { color: colors.text, fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: -0.4 },
  pathHeroProgress: { color: colors.muted, fontSize: 14, lineHeight: 20, fontVariant: ['tabular-nums'] },
  goalsHero: { minHeight: 148, flexDirection: 'row', alignItems: 'center', gap: 18,
    borderRadius: 28, backgroundColor: colors.hero, padding: 20 },
  goalsTarget: { width: 82, height: 82, flexShrink: 0, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center', backgroundColor: colors.raised },
  goalsTargetRing: { width: 50, height: 50, borderRadius: 25, borderWidth: 7,
    borderColor: colors.accentStrong, alignItems: 'center', justifyContent: 'center' },
  goalsTargetCore: { width: 16, height: 16, borderRadius: 8, backgroundColor: colors.accentStrong },
  goalsHeroCopy: { flex: 1, minWidth: 0, alignItems: 'flex-start', gap: 12 },
  goalsDate: { color: colors.text, fontSize: 20, lineHeight: 27, fontWeight: '700' },
  goalsMotivation: { minHeight: 142, flexDirection: 'row', alignItems: 'center', gap: 18,
    borderRadius: 28, backgroundColor: colors.hero, padding: 20 },
  goalsMotivationCopy: { flex: 1, minWidth: 0, alignItems: 'flex-start', gap: 12 },
  goalsMotivationText: { color: colors.text, fontSize: 21, lineHeight: 28, fontWeight: '700' },
  sprout: { width: 82, height: 82, flexShrink: 0 },
  sproutStem: { position: 'absolute', left: 39, top: 29, width: 4, height: 45,
    borderRadius: 2, backgroundColor: colors.accentStrong },
  sproutLeafLeft: { position: 'absolute', left: 13, top: 25, width: 30, height: 20,
    borderTopLeftRadius: 24, borderBottomRightRadius: 24, backgroundColor: colors.illustrationFront,
    transform: [{ rotate: '24deg' }] },
  sproutLeafRight: { position: 'absolute', right: 10, top: 17, width: 32, height: 21,
    borderTopRightRadius: 24, borderBottomLeftRadius: 24, backgroundColor: colors.illustrationFront,
    transform: [{ rotate: '-20deg' }] },
  categoryRail: { gap: 8, paddingRight: 30 },
}));

