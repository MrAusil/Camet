import type { UserRole } from '../types/index.js';

export interface IAuthPayload {
  userId: number;
  uuid: string;
  email: string;
  role: UserRole;
}

export interface ITokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface IAuthResponse {
  user: {
    uuid: string;
    email: string;
    role: UserRole;
    isVerified: boolean;
  };
  tokens: ITokenPair;
}

export interface IRefreshTokenData {
  id: number;
  token: string;
  userId: number;
  expiresAt: Date;
  createdAt: Date;
  revokedAt: Date | null;
}
