import React, { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import type {
  AppTab,
  LearnerProgress,
  LessonDefinition,
} from './types/adventure';
import {
  loadProgressSync,
  progressRepository,
} from './services/progressRepository';
import {
  getReviewDeck,
  recordLessonCompletion,
  recordPracticeReward,
  recordReviewResult,
  recordSpeakingCompletion,
} from './utils/progression';
import { AppShell } from './components/layout/AppShell';
import { EASE_OUT_EXPO } from './components/ui/AdventureMotion';
import { HomeView } from './components/views/HomeView';
import { JourneyMapView } from './components/views/JourneyMapView';
import { PracticeView } from './components/views/PracticeView';
import { SpeakingView } from './components/views/SpeakingView';
import { ReviewView } from './components/views/ReviewView';
import { ProfileView } from './components/views/ProfileView';
import {
  LessonCompletionOutcome,
  LessonRunnerView,
} from './components/lesson/LessonRunnerView';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [progress, setProgress] = useState<LearnerProgress>(() =>
    loadProgressSync()
  );
  const [activeLesson, setActiveLesson] = useState<LessonDefinition | null>(null);

  useEffect(() => {
    void progressRepository.save(progress);
  }, [progress]);

  const dueReviewCount = getReviewDeck(progress).filter(
    (item) => item.entry.needsReview
  ).length;

  const handleSelectTab = (tab: AppTab) => {
    setActiveLesson(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartLesson = (lesson: LessonDefinition) => {
    if (!lesson.isPlayable) return;
    setActiveLesson(lesson);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteLesson = (
    lesson: LessonDefinition,
    correctCount: number,
    totalCount: number
  ): LessonCompletionOutcome => {
    const result = recordLessonCompletion(
      progress,
      lesson,
      correctCount,
      totalCount
    );
    setProgress(result.progress);
    return {
      xpEarned: result.xpEarned,
      accuracy: result.accuracy,
      newlyUnlockedLessonIds: result.newlyUnlockedLessonIds,
      newlyUnlockedAchievements: result.newlyUnlockedAchievements,
    };
  };

  const handleEarnPracticeXp = (xp: number, markComplete = false) => {
    setProgress((prev) => recordPracticeReward(prev, xp, markComplete).progress);
  };

  const handleCompleteSpeaking = (xp: number) => {
    setProgress((prev) => recordSpeakingCompletion(prev, xp).progress);
  };

  const handleRecordReview = (itemId: string, remembered: boolean) => {
    setProgress((prev) => recordReviewResult(prev, itemId, remembered));
  };

  const handleResetProgress = () => {
    void progressRepository.reset().then((fresh) => {
      setProgress(fresh);
      setActiveLesson(null);
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <AppShell
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        progress={progress}
        dueReviewCount={dueReviewCount}
      >
        <AnimatePresence mode="wait">
          {activeLesson ? (
            <motion.div
              key={`lesson-${activeLesson.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            >
              <LessonRunnerView
                lesson={activeLesson}
                onComplete={handleCompleteLesson}
                onExit={() => {
                  setActiveLesson(null);
                  setActiveTab('journey');
                }}
                onStartNextLesson={(next) => handleStartLesson(next)}
              />
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            >
              {activeTab === 'home' ? (
                <HomeView
                  progress={progress}
                  dueReviewCount={dueReviewCount}
                  onStartLesson={handleStartLesson}
                  onNavigate={handleSelectTab}
                />
              ) : null}

              {activeTab === 'journey' ? (
                <JourneyMapView
                  progress={progress}
                  onStartLesson={handleStartLesson}
                />
              ) : null}

              {activeTab === 'practice' ? (
                <PracticeView onEarnPracticeXp={handleEarnPracticeXp} />
              ) : null}

              {activeTab === 'speaking' ? (
                <SpeakingView onCompleteSpeaking={handleCompleteSpeaking} />
              ) : null}

              {activeTab === 'review' ? (
                <ReviewView
                  progress={progress}
                  onRecordReview={handleRecordReview}
                  onGoToJourney={() => handleSelectTab('journey')}
                />
              ) : null}

              {activeTab === 'profile' ? (
                <ProfileView
                  progress={progress}
                  onResetProgress={handleResetProgress}
                />
              ) : null}
            </motion.div>
          )}
        </AnimatePresence>
      </AppShell>
    </MotionConfig>
  );
}
