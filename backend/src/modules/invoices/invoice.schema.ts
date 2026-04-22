import { z } from 'zod';

const lineItemSchema = z
  .object({
    description: z.string().min(1).max(500),
    qty: z.number().nonnegative(),
    unitPrice: z.number().nonnegative(),
  })
  .strict();

export const listInvoicesQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    status: z.enum(['draft', 'published', 'archived']).optional(),
    q: z.string().max(200).optional(),
    sort: z.enum(['createdAt_desc', 'createdAt_asc']).default('createdAt_desc'),
  })
  .strict();

export const createInvoiceBodySchema = z
  .object({
    invoiceNumber: z.string().min(3).max(50).optional(),
    status: z.enum(['draft', 'published', 'archived']).optional(),

    templateId: z.string().optional(),
    font: z.string().max(100).optional(),
    colorScheme: z.string().max(50).optional(),

    from: z.record(z.string(), z.any()).default({}),
    to: z.record(z.string(), z.any()).default({}),

    issueDate: z.coerce.date().optional(),
    dueDate: z.coerce.date().optional(),

    lineItems: z.array(lineItemSchema).min(1),
    currency: z.string().min(3).max(10).default('USD'),

    taxPercent: z.number().min(0).max(100).default(0),
    discount: z
      .object({
        kind: z.enum(['flat', 'percent']).default('flat'),
        value: z.number().min(0).default(0),
      })
      .default({ kind: 'flat', value: 0 }),

    notes: z.string().max(20_000).optional(),
    terms: z.string().max(20_000).optional(),
    signatureData: z.string().max(200_000).optional(),
  })
  .strict();

export const updateInvoiceBodySchema = createInvoiceBodySchema.partial().strict();

export const changeStatusBodySchema = z
  .object({
    status: z.enum(['draft', 'published', 'archived']),
  })
  .strict();

export const idParamsSchema = z
  .object({
    id: z.string().min(1),
  })
  .strict();

