import { z } from 'zod';

const lineItemSchema = z
  .object({
    description: z.string().min(1).max(500),
    qty: z.number().nonnegative(),
    unitPrice: z.number().nonnegative(),
  })
  .strict();

<<<<<<< Updated upstream
const newItemSchema = z
  .object({
    name: z.string().min(1).max(500),
    quantity: z.number().nonnegative(),
    price: z.number().nonnegative(),
    tax: z.number().min(0).max(100).default(0),
  })
  .strict();

=======
>>>>>>> Stashed changes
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

<<<<<<< Updated upstream
    // New fields
    businessDetails: z.record(z.string(), z.any()).default({}),
    clientDetails: z.record(z.string(), z.any()).default({}),
    invoiceDate: z.coerce.date().optional(),
    dueDate: z.coerce.date().optional(),
    items: z.array(newItemSchema).optional(),
    subtotal: z.number().min(0).optional(),
    taxTotal: z.number().min(0).optional(),
    discount: z.number().min(0).optional(),
    totalAmount: z.number().min(0).optional(),
    paymentDetails: z.record(z.string(), z.any()).default({}),
    notes: z.string().max(20_000).optional(),

    // Existing fields
=======
    issueDate: z.coerce.date().optional(),
    dueDate: z.coerce.date().optional(),

>>>>>>> Stashed changes
    lineItems: z.array(lineItemSchema).min(1),
    currency: z.string().min(3).max(10).default('USD'),

    taxPercent: z.number().min(0).max(100).default(0),
<<<<<<< Updated upstream
    oldDiscount: z
=======
    discount: z
>>>>>>> Stashed changes
      .object({
        kind: z.enum(['flat', 'percent']).default('flat'),
        value: z.number().min(0).default(0),
      })
      .default({ kind: 'flat', value: 0 }),

<<<<<<< Updated upstream
=======
    notes: z.string().max(20_000).optional(),
>>>>>>> Stashed changes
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

