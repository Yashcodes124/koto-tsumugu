import type { JlptTrack, LearnerProgress } from './adventure';

export type SyncStatus =
  | 'local'
  | 'loading'
  | 'syncing'
  | 'synced'
  | 'offline'
  | 'error'
  | 'session_expired';

export type ReviewLogRating = 'again' | 'good';
export type ReviewLogRatingInt = 1 | 2 | 3 | 4;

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

export type AuthModalMode = 'login' | 'register' | 'reset';

export interface PendingMigrationState {
  userId: string;
  userEmail: string;
  displayName: string;
  localProgress: LearnerProgress;
  cloudProgress: LearnerProgress | null;
}

export type MigrationChoice = 'use_cloud' | 'merge' | 'migrate_guest' | 'start_fresh';
