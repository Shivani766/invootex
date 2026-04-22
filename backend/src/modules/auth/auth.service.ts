import crypto from 'crypto';

import bcrypt from 'bcryptjs';
import { Types } from 'mongoose';

import { env } from '../../config/env';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt';
import { safeCompare } from '../../utils/tokenCompare';
import { sendPasswordResetEmail } from '../../services/email.service';
import { User } from '../users/user.model';
import { sha256Hex } from '../users/user.service';

const REFRESH_COOKIE_NAME = 'invootex_rt';

export function getRefreshCookieName() {
  return REFRESH_COOKIE_NAME;
}

export function getRefreshCookieOptions() {
  const secure = env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure,
    sameSite: 'strict' as const,
    path: '/api/v1/auth',
    domain: env.COOKIE_DOMAIN || undefined,
  };
}

export async function registerUser(input: { name: string; email: string; password: string }) {
  const passwordHash = await bcrypt.hash(input.password, 10);
  const user = await User.create({
    name: input.name,
    email: input.email.toLowerCase(),
    passwordHash,
  });

  const sessionId = new Types.ObjectId();
  const jti = crypto.randomUUID();
  const refreshToken = signRefreshToken({ sub: String(user._id), sid: String(sessionId), jti });
  const refreshTokenHash = await bcrypt.hash(refreshToken, 10);

  user.sessions.push({ _id: sessionId, refreshTokenHash, createdAt: new Date(), lastUsedAt: new Date() } as any);
  await user.save();

  const accessToken = signAccessToken(String(user._id));
  return { user, accessToken, refreshToken };
}

export async function loginUser(input: { email: string; password: string }, meta: { userAgent?: string; ip?: string }) {
  const email = input.email.toLowerCase();
  const user = await User.findOne({ email, isDeleted: false });
  if (!user) return { ok: false as const, reason: 'INVALID_CREDENTIALS' as const };

  if (user.lockUntil && user.lockUntil.getTime() > Date.now()) {
    return { ok: false as const, reason: 'ACCOUNT_LOCKED' as const };
  }

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) {
    user.failedLoginCount += 1;
    if (user.failedLoginCount >= 5) {
      user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
      user.failedLoginCount = 0;
    }
    await user.save();
    return { ok: false as const, reason: 'INVALID_CREDENTIALS' as const };
  }

  user.failedLoginCount = 0;
  user.lockUntil = undefined;

  const sessionId = new Types.ObjectId();
  const jti = crypto.randomUUID();
  const refreshToken = signRefreshToken({ sub: String(user._id), sid: String(sessionId), jti });
  const refreshTokenHash = await bcrypt.hash(refreshToken, 10);

  user.sessions.push({
    _id: sessionId,
    refreshTokenHash,
    createdAt: new Date(),
    lastUsedAt: new Date(),
    userAgent: meta.userAgent,
    ip: meta.ip,
  } as any);
  await user.save();

  const accessToken = signAccessToken(String(user._id));
  return { ok: true as const, user, accessToken, refreshToken };
}

export async function rotateRefreshToken(presentedToken: string) {
  const payload = verifyRefreshToken(presentedToken);
  const user = await User.findOne({ _id: payload.sub, isDeleted: false });
  if (!user) return { ok: false as const, reason: 'REFRESH_TOKEN_INVALID' as const };

  const session: any = user.sessions.id(payload.sid);
  if (!session || session.revokedAt) {
    return { ok: false as const, reason: 'REFRESH_TOKEN_INVALID' as const };
  }

  const matches = await bcrypt.compare(presentedToken, session.refreshTokenHash);
  if (!matches) {
    // Breach signal: token reuse or DB compromise; revoke all sessions
    user.sessions = user.sessions.map((s: any) => ({ ...s.toObject(), revokedAt: new Date() })) as any;
    await user.save();
    return { ok: false as const, reason: 'REFRESH_TOKEN_INVALID' as const };
  }

  const jti = crypto.randomUUID();
  const newRefreshToken = signRefreshToken({ sub: payload.sub, sid: payload.sid, jti });
  session.refreshTokenHash = await bcrypt.hash(newRefreshToken, 10);
  session.lastUsedAt = new Date();
  await user.save();

  const accessToken = signAccessToken(payload.sub);
  return { ok: true as const, accessToken, refreshToken: newRefreshToken };
}

export async function logoutWithRefreshToken(presentedToken?: string) {
  if (!presentedToken) return;
  try {
    const payload = verifyRefreshToken(presentedToken);
    const user = await User.findOne({ _id: payload.sub, isDeleted: false });
    if (!user) return;
    const session: any = user.sessions.id(payload.sid);
    if (!session) return;

    const matches = await bcrypt.compare(presentedToken, session.refreshTokenHash);
    if (!matches) return;

    session.revokedAt = new Date();
    await user.save();
  } catch {
    return;
  }
}

export async function startPasswordReset(email: string, resetUrlBase: string) {
  const user = await User.findOne({ email: email.toLowerCase(), isDeleted: false });
  if (!user) return;

  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = sha256Hex(token);
  user.passwordResetTokenHash = tokenHash;
  user.passwordResetExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
  await user.save();

  const resetUrl = `${resetUrlBase}?token=${encodeURIComponent(token)}`;
  await sendPasswordResetEmail({ to: user.email, resetUrl });
}

export async function completePasswordReset(token: string, newPassword: string) {
  const tokenHash = sha256Hex(token);
  const user = await User.findOne({ passwordResetTokenHash: tokenHash, isDeleted: false });
  if (!user || !user.passwordResetExpiresAt || user.passwordResetExpiresAt.getTime() < Date.now()) {
    return { ok: false as const };
  }

  // Timing-safe confirmation that the stored hash still matches (avoid subtle edge cases)
  if (!safeCompare(user.passwordResetTokenHash ?? '', tokenHash)) return { ok: false as const };

  await setNewPasswordAndRevokeSessions(String(user._id), newPassword);
  return { ok: true as const };
}

async function setNewPasswordAndRevokeSessions(userId: string, newPassword: string) {
  const passwordHash = await bcrypt.hash(newPassword, 10);
  await User.updateOne(
    { _id: userId, isDeleted: false },
    { passwordHash, passwordResetTokenHash: undefined, passwordResetExpiresAt: undefined, sessions: [] }
  );
}

