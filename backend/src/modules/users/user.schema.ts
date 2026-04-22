import { z } from 'zod';

export const updateMeBodySchema = z
  .object({
    name: z.string().min(1).max(100).optional(),
    signatureType: z.enum(['font', 'draw', 'none']).optional(),
    signatureData: z.string().max(200_000).optional(),
  })
  .strict();

export const deleteMeBodySchema = z
  .object({
    confirmText: z.literal('DELETE'),
  })
  .strict();

