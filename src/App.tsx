import React, { useEffect, useState } from 'react';
import type {
  AppView,
  CuratedLesson,
  LearningModeId,
  SessionConfig,
  WeeklyCadenceDay,
} from './types/koto';
import { INITIAL_LESSONS, WEEKLY_CADENCE } from './data/kotoData';
import { applyLessonProgress } from './utils/studyLogic';
import {
  EditorialFooter,
  MobileBottomNav,
  TopNavigation,
} from './components/layout/Navigation';
import { DashboardView } from './components/views/DashboardView';
import { ModesView } from './components/views/ModesView';
import { LessonPreviewView } from './components/views/LessonPreviewView';
import { DesignSystemView } from './components/views/DesignSystemView';

const STORAGE_KEY = 'koto_phase1_state_v1';

interface PersistedState {
  lessons: CuratedLesson[];
  dailyMinutes: number;
  sessionConfig: SessionConfig;
}

const DEFAULT_CONFIG: SessionConfig = {
  mode: 'cadence',
  durationMinutes: 12,
  furiganaPolicy: 'always',
  focus: 'balanced',
};

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        lessons: INITIAL_LESSONS,
        dailyMinutes: 18,
        sessionConfig: DEFAULT_CONFIG,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      lessons: Array.isArray(parsed.lessons) && parsed.lessons.length > 0 ? parsed.lessons : INITIAL_LESSONS,
      dailyMinutes: typeof parsed.dailyMinutes === 'number' ? parsed.dailyMinutes : 18,
      sessionConfig: parsed.sessionConfig ?? DEFAULT_CONFIG,
    };
  } catch {
    return {
      lessons: INITIAL_LESSONS,
      dailyMinutes: 18,
      sessionConfig: DEFAULT_CONFIG,
    };
  }
}

export default function App() {
  const initial = loadInitialState();

  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [lessons, setLessons] = useState<CuratedLesson[]>(initial.lessons);
  const [dailyMinutes, setDailyMinutes] = useState<number>(initial.dailyMinutes);
  const [sessionConfig, setSessionConfig] = useState<SessionConfig>(initial.sessionConfig);
  const [activeLessonId, setActiveLessonId] = useState<string>(
    initial.lessons.find((l) => l.status === 'in_progress')?.id ?? initial.lessons[0].id
  );

  const dailyGoalMinutes = 25;

  useEffect(() => {
    try {
      const payload: PersistedState = { lessons, dailyMinutes, sessionConfig };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [lessons, dailyMinutes, sessionConfig]);

  const weeklyCadence: WeeklyCadenceDay[] = WEEKLY_CADENCE.map((day, idx) =>
    idx === 5 ? { ...day, minutes: dailyMinutes } : day
  );

  const activeLesson =
    lessons.find((l) => l.id === activeLessonId) ?? lessons[0];

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLesson = (lesson: CuratedLesson) => {
    setActiveLessonId(lesson.id);
    setSessionConfig((prev) => ({ ...prev, mode: lesson.mode }));
    handleNavigate('lesson');
  };

  const handleSelectModeFromDashboard = (mode: LearningModeId) => {
    setSessionConfig((prev) => ({ ...prev, mode }));
    handleNavigate('modes');
  };

  const handleLaunchMode = (config: SessionConfig) => {
    setSessionConfig(config);
    const matchingLesson =
      lessons.find((l) => l.mode === config.mode && l.status !== 'completed') ??
      lessons.find((l) => l.mode === config.mode) ??
      lessons[0];
    setActiveLessonId(matchingLesson.id);
    handleNavigate('lesson');
  };

  const handleBeginStudy = () => {
    const resumeTarget =
      lessons.find((l) => l.status === 'in_progress') ?? lessons[0];
    handleOpenLesson(resumeTarget);
  };

  const handleCompletePreview = (lessonId: string, minutesEarned: number) => {
    setLessons((prev) => applyLessonProgress(prev, lessonId, 100));
    setDailyMinutes((prev) => prev + minutesEarned);
  };

  return (
    <div className="min-h-screen flex flex-col bg-washi text-sumi">
      <TopNavigation
        activeView={activeView}
        onNavigate={handleNavigate}
        onBeginStudy={handleBeginStudy}
      />

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-8">
        {activeView === 'dashboard' ? (
          <DashboardView
            lessons={lessons}
            dailyMinutes={dailyMinutes}
            dailyGoalMinutes={dailyGoalMinutes}
            weeklyCadence={weeklyCadence}
            onOpenLesson={handleOpenLesson}
            onSelectMode={handleSelectModeFromDashboard}
            onNavigateModes={() => handleNavigate('modes')}
          />
        ) : null}

        {activeView === 'modes' ? (
          <ModesView
            sessionConfig={sessionConfig}
            onUpdateConfig={setSessionConfig}
            onLaunchMode={handleLaunchMode}
          />
        ) : null}

        {activeView === 'lesson' ? (
          <LessonPreviewView
            sessionConfig={sessionConfig}
            activeLesson={activeLesson}
            onUpdateConfig={setSessionConfig}
            onCompletePreview={handleCompletePreview}
            onReturnDashboard={() => handleNavigate('dashboard')}
          />
        ) : null}

        {activeView === 'system' ? (
          <DesignSystemView
            lessons={lessons}
            onOpenLesson={handleOpenLesson}
          />
        ) : null}
      </main>

      <EditorialFooter onNavigate={handleNavigate} />
      <MobileBottomNav activeView={activeView} onNavigate={handleNavigate} />
    </div>
  );
}
