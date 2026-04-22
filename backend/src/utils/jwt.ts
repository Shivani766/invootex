import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export type AccessTokenPayload = {
  sub: string; // userId
};

export type RefreshTokenPayload = {
  sub: string; // userId
  sid: string; // session id
  jti: string; // rotation id
};

export function signAccessToken(userId: string) {
  const payload: AccessTokenPayload = { sub: userId };
  return jwt.sign(
    payload,
    env.JWT_ACCESS_SECRET as jwt.Secret,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN as any } as jwt.SignOptions
  );
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload;
}

export function signRefreshToken(payload: RefreshTokenPayload) {
  return jwt.sign(
    payload,
    env.JWT_REFRESH_SECRET as jwt.Secret,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN as any } as jwt.SignOptions
  );
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshTokenPayload;
}

