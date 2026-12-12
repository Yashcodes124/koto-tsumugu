import type { CharacterId, JlptTrack, LearnerProgress } from './adventure';

export type SyncStatus =
  | 'local'
  | 'loading'
  | 'syncing'
  | 'synced'
  | 'offline'
  | 'error'
  | 'session_expired';

export type ReviewLogRating = 'again' | 'good';

export interface UserProfileRecord {
  id: string;
  displayName: string;
  avatar: CharacterId;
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
