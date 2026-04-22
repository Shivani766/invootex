import { z } from 'zod';

export const registerBodySchema = z
  .object({
    name: z.string().min(1).max(100),
    email: z.string().email().max(255),
    password: z.string().min(8).max(200),
  })
  .strict();

export const loginBodySchema = z
  .object({
    email: z.string().email().max(255),
    password: z.string().min(8).max(200),
  })
  .strict();

export const forgotPasswordBodySchema = z
  .object({
    email: z.string().email().max(255),
  })
  .strict();

export const resetPasswordBodySchema = z
  .object({
    token: z.string().min(10),
    newPassword: z.string().min(8).max(200),
  })
  .strict();

