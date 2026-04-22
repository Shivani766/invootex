import type { RequestHandler } from 'express';

import { env } from '../../config/env';

import {
  completePasswordReset,
  getRefreshCookieName,
  getRefreshCookieOptions,
  logoutWithRefreshToken,
  registerUser,
  rotateRefreshToken,
  startPasswordReset,
  loginUser,
} from './auth.service';
import { forgotPasswordBodySchema, loginBodySchema, registerBodySchema, resetPasswordBodySchema } from './auth.schema';

function getRequestMeta(req: any) {
  const meta: { userAgent?: string; ip?: string } = {};
  const ua = req.get('user-agent') as string | undefined;
  const ip = ((req.headers['x-forwarded-for'] as string | undefined) ?? req.ip) as string | undefined;
  if (ua) meta.userAgent = ua;
  if (ip) meta.ip = ip;
  return meta;
}

export const register: RequestHandler = async (req, res, next) => {
  try {
    const body = registerBodySchema.parse(req.body);
    const { user, accessToken, refreshToken } = await registerUser(body);

    res.cookie(getRefreshCookieName(), refreshToken, getRefreshCookieOptions());
    return res.status(201).json({
      success: true,
      data: {
        accessToken,
        user: { id: String(user._id), name: user.name, email: user.email, plan: user.plan },
      },
    });
  } catch (err: any) {
    if (err?.code === 11000) {
      return next(Object.assign(new Error('Email already in use'), { statusCode: 409, code: 'CONFLICT' }));
    }
    next(err);
  }
};

export const login: RequestHandler = async (req, res, next) => {
  try {
    const body = loginBodySchema.parse(req.body);
    const result = await loginUser(body, getRequestMeta(req));
    if (!result.ok) {
      if (result.reason === 'ACCOUNT_LOCKED') {
        throw Object.assign(new Error('Account locked. Try again later.'), { statusCode: 429, code: 'RATE_LIMIT_EXCEEDED' });
      }
      throw Object.assign(new Error('Invalid email or password'), { statusCode: 401, code: 'UNAUTHORIZED' });
    }

    res.cookie(getRefreshCookieName(), result.refreshToken, getRefreshCookieOptions());
    return res.json({
      success: true,
      data: {
        accessToken: result.accessToken,
        user: { id: String(result.user._id), name: result.user.name, email: result.user.email, plan: result.user.plan },
      },
    });
  } catch (err) {
    next(err);
  }
};

export const refresh: RequestHandler = async (req, res, next) => {
  try {
    const presentedToken = req.cookies?.[getRefreshCookieName()];
    if (!presentedToken) throw Object.assign(new Error('Missing refresh token'), { statusCode: 401, code: 'REFRESH_TOKEN_INVALID' });

    const rotated = await rotateRefreshToken(String(presentedToken));
    if (!rotated.ok) throw Object.assign(new Error('Invalid refresh token'), { statusCode: 401, code: 'REFRESH_TOKEN_INVALID' });

    res.cookie(getRefreshCookieName(), rotated.refreshToken, getRefreshCookieOptions());
    return res.json({ success: true, data: { accessToken: rotated.accessToken } });
  } catch (err) {
    next(err);
  }
};

export const logout: RequestHandler = async (req, res, next) => {
  try {
    const presentedToken = req.cookies?.[getRefreshCookieName()];
    await logoutWithRefreshToken(presentedToken ? String(presentedToken) : undefined);

    res.clearCookie(getRefreshCookieName(), getRefreshCookieOptions());
    return res.json({ success: true, data: { ok: true } });
  } catch (err) {
    next(err);
  }
};

export const forgotPassword: RequestHandler = async (req, res, next) => {
  try {
    const body = forgotPasswordBodySchema.parse(req.body);
    const base = env.CLIENT_URL.replace(/\/+$/, '');
    await startPasswordReset(body.email, `${base}/reset-password`);
    // Always success to avoid email enumeration
    return res.json({ success: true, data: { ok: true } });
  } catch (err) {
    next(err);
  }
};

export const resetPassword: RequestHandler = async (req, res, next) => {
  try {
    const body = resetPasswordBodySchema.parse(req.body);
    const result = await completePasswordReset(body.token, body.newPassword);
    if (!result.ok) throw Object.assign(new Error('Invalid or expired token'), { statusCode: 400, code: 'INVALID_REQUEST' });
    return res.json({ success: true, data: { ok: true } });
  } catch (err) {
    next(err);
  }
};

