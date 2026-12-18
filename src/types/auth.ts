export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  provider: 'google' | 'mock';
  createdAt: string;
}

export interface AuthSession {
  accessToken: string;
  expiresAt: number;
  user: UserProfile;
}

export type AuthStateChangeCallback = (session: AuthSession | null) => void;
