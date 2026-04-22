import type { RequestHandler } from 'express';
import { verifyAccessToken } from '../utils/jwt';

export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.header('authorization') ?? '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    const err = new Error('Unauthorized') as any;
    err.statusCode = 401;
    err.code = 'UNAUTHORIZED';
    return next(err);
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub, plan: 'free' }; // plan is overwritten by DB reads where needed
    return next();
  } catch {
    const err = new Error('Invalid token') as any;
    err.statusCode = 401;
    err.code = 'TOKEN_INVALID';
    return next(err);
  }
};

