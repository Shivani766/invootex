import type { ErrorRequestHandler } from 'express';
import type { ZodError } from 'zod';

type ApiErrorShape = {
  statusCode: number;
  code: string;
  message: string;
  fields?: Record<string, string[]>;
};

function isZodError(err: unknown): err is ZodError {
  return typeof err === 'object' && err !== null && 'issues' in err;
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const fallback: ApiErrorShape = {
    statusCode: 500,
    code: 'INTERNAL_ERROR',
    message: 'Something went wrong',
  };

  if (isZodError(err)) {
    const fields: Record<string, string[]> = {};
    for (const issue of err.issues) {
      const key = issue.path.join('.') || 'root';
      fields[key] = fields[key] ?? [];
      fields[key].push(issue.message);
    }
    return res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Validation failed', fields },
    });
  }

  const anyErr = err as Partial<ApiErrorShape> & { stack?: string };
  const statusCode = Number.isInteger(anyErr.statusCode) ? (anyErr.statusCode as number) : fallback.statusCode;
  const code = typeof anyErr.code === 'string' ? anyErr.code : fallback.code;
  const message = typeof anyErr.message === 'string' ? anyErr.message : fallback.message;

  return res.status(statusCode).json({
    success: false,
    error: { code, message },
  });
};

