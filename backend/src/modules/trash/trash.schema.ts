import { z } from 'zod';

export const idParamsSchema = z
  .object({
    id: z.string().min(1),
  })
  .strict();

export const deleteTrashBodySchema = z
  .object({
    confirmText: z.literal('DELETE'),
  })
  .strict();

