import type { JlptTrack, LearnerProgress } from './adventure';

export type SyncStatus =
  | 'local'
  | 'loading'
  | 'syncing'
  | 'synced'
  | 'offline'
  | 'error'
  | 'session_expired';

export type ReviewLogRating = 'again' | 'hard' | 'good' | 'easy';
export type ReviewLogRatingInt = 1 | 2 | 3 | 4;

export interface ReviewLogRecord {
  id?: string;
  itemId: string;
  rating: ReviewLogRatingInt;
  reviewedAt: string;
}

export interface UserProfileRecord {
  id: string;
  displayName: string;
  /** Built-in companion key ('mochi' | 'hana' | 'ren' | 'sora') or validated https:// URL */
  avatarUrl: string | null;
  preferredLevel: JlptTrack;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthUserSummary {
  id: string;
  email: string;
  profile: UserProfileRecord;
}

export type AuthModalMode = 'login' | 'register' | 'reset' | 'update_password';

export type AuthNoticeAction =
  | 'open_login'
  | 'open_register'
  | 'open_reset'
  | 'open_update_password';

export interface AuthCallbackNotice {
  tone: 'success' | 'error' | 'info';
  title: string;
  message: string;
  action?: AuthNoticeAction;
  actionLabel?: string;
}

export interface PendingMigrationState {
  userId: string;
  userEmail: string;
  displayName: string;
  localProgress: LearnerProgress;
  cloudProgress: LearnerProgress | null;
}

export type MigrationChoice = 'use_cloud' | 'merge' | 'migrate_guest' | 'start_fresh';
