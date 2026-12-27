import React, { lazy } from 'react';

export const JourneyMapView = lazy(() =>
  import('../components/views/JourneyMapView').then((m) => ({
    default: m.JourneyMapView,
  }))
);

export const KanjiCenterView = lazy(() =>
  import('../components/views/KanjiCenterView').then((m) => ({
    default: m.KanjiCenterView,
  }))
);

export const PracticeView = lazy(() =>
  import('../components/views/PracticeView').then((m) => ({
    default: m.PracticeView,
  }))
);

export const SpeakingView = lazy(() =>
  import('../components/views/SpeakingView').then((m) => ({
    default: m.SpeakingView,
  }))
);

export const ReviewView = lazy(() =>
  import('../components/views/ReviewView').then((m) => ({
    default: m.ReviewView,
  }))
);

export const CommunityLibraryView = lazy(() =>
  import('../components/views/CommunityLibraryView').then((m) => ({
    default: m.CommunityLibraryView,
  }))
);

export const ProfileView = lazy(() =>
  import('../components/views/ProfileView').then((m) => ({
    default: m.ProfileView,
  }))
);

export const LessonRunnerView = lazy(() =>
  import('../components/lesson/LessonRunnerView').then((m) => ({
    default: m.LessonRunnerView,
  }))
);

export const ViewLoadingFallback: React.FC = () => (
  <div
    role="status"
    aria-live="polite"
    className="flex min-h-[260px] items-center justify-center rounded-3xl border border-[#DCE4F0] bg-white p-8 text-sm font-semibold text-[#475569] shadow-sm"
  >
    Loading section...
  </div>
);
