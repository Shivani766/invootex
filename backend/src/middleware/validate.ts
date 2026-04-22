import type { RequestHandler } from 'express';
import type { z } from 'zod';

export function validate(opts: {
  body?: z.ZodTypeAny;
  query?: z.ZodTypeAny;
  params?: z.ZodTypeAny;
}): RequestHandler {
  return (req, _res, next) => {
    try {
      if (opts.body) req.body = opts.body.parse(req.body);
      if (opts.query) (req as any).query = opts.query.parse(req.query);
      if (opts.params) (req as any).params = opts.params.parse(req.params);
      next();
    } catch (err) {
      next(err);
    }
  };
}

