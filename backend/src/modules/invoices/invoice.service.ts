import { Types } from 'mongoose';

import { Invoice } from './invoice.model';
import { nextInvoiceNumber } from './invoiceNumber';

function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function computeTotals(input: {
  lineItems: Array<{ qty: number; unitPrice: number; description: string }>;
  taxPercent: number;
<<<<<<< Updated upstream
  discount: { kind: 'flat' | 'percent'; value: number } | number;
=======
  discount: { kind: 'flat' | 'percent'; value: number };
>>>>>>> Stashed changes
}) {
  const subTotal = round2(
    input.lineItems.reduce((sum, li) => sum + round2(li.qty * li.unitPrice), 0)
  );
<<<<<<< Updated upstream
  let discountObj: { kind: 'flat' | 'percent'; value: number };
  if (typeof input.discount === 'number') {
    discountObj = { kind: 'flat', value: input.discount };
  } else {
    discountObj = input.discount;
  }
  const taxAmount = round2((subTotal * input.taxPercent) / 100);
  const discountAmount =
    discountObj.kind === 'percent' ? round2((subTotal * discountObj.value) / 100) : round2(discountObj.value);
=======
  const taxAmount = round2((subTotal * input.taxPercent) / 100);
  const discountAmount =
    input.discount.kind === 'percent' ? round2((subTotal * input.discount.value) / 100) : round2(input.discount.value);
>>>>>>> Stashed changes
  const grandTotal = round2(Math.max(0, subTotal + taxAmount - discountAmount));

  return { subTotal, taxAmount, discountAmount, grandTotal };
}

export async function enforcePlanRules(opts: { userPlan: 'free' | 'pro'; userId: string; now?: Date }) {
  const now = opts.now ?? new Date();
  if (opts.userPlan !== 'free') return { historyFrom: undefined as Date | undefined };

  const historyFrom = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  return { historyFrom };
}

export async function canCreateInvoice(opts: { userPlan: 'free' | 'pro'; userId: string; now?: Date }) {
  const now = opts.now ?? new Date();
  if (opts.userPlan !== 'free') return { ok: true as const };

  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0));
  const monthEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1, 0, 0, 0));

  const createdThisMonth = await Invoice.countDocuments({
    userId: new Types.ObjectId(opts.userId),
    createdAt: { $gte: monthStart, $lt: monthEnd },
    isDeleted: false,
  });
  if (createdThisMonth >= 5) return { ok: false as const, reason: 'PLAN_LIMIT' as const };
  return { ok: true as const };
}

export async function createInvoice(opts: { userId: string; userPlan: 'free' | 'pro'; body: any }) {
  const allowed = await canCreateInvoice({ userId: opts.userId, userPlan: opts.userPlan });
  if (!allowed.ok) {
    const err = new Error('Free plan limit reached') as any;
    err.statusCode = 403;
    err.code = 'FORBIDDEN';
    throw err;
  }

  const now = new Date();
  const invoiceNumber = opts.body.invoiceNumber ?? (await nextInvoiceNumber(opts.userId, now));

  const lineItems = opts.body.lineItems.map((li: any) => ({
    description: li.description,
    qty: li.qty,
    unitPrice: li.unitPrice,
    total: round2(li.qty * li.unitPrice),
  }));

  const totals = computeTotals({
    lineItems,
    taxPercent: opts.body.taxPercent ?? 0,
<<<<<<< Updated upstream
    discount: opts.body.oldDiscount ?? opts.body.discount ?? { kind: 'flat', value: 0 },
=======
    discount: opts.body.discount ?? { kind: 'flat', value: 0 },
>>>>>>> Stashed changes
  });

  const doc = await Invoice.create({
    userId: new Types.ObjectId(opts.userId),
    invoiceNumber,
    status: opts.body.status ?? 'draft',
    templateId: opts.body.templateId ? new Types.ObjectId(opts.body.templateId) : undefined,
    font: opts.body.font ?? '',
    colorScheme: opts.body.colorScheme ?? '',
    from: opts.body.from ?? {},
    to: opts.body.to ?? {},
    issueDate: opts.body.issueDate,
    dueDate: opts.body.dueDate,
    lineItems,
    currency: opts.body.currency ?? 'USD',
    taxPercent: opts.body.taxPercent ?? 0,
    discount: opts.body.discount ?? { kind: 'flat', value: 0 },
    totals,
    notes: opts.body.notes ?? '',
    terms: opts.body.terms ?? '',
    signatureData: opts.body.signatureData ?? '',
    isDeleted: false,
  });

  return doc.toObject();
}

export async function listInvoices(opts: {
  userId: string;
  userPlan: 'free' | 'pro';
  query: {
    page: number;
    limit: number;
    status?: ('draft' | 'published' | 'archived') | undefined;
    q?: string | undefined;
    sort: 'createdAt_desc' | 'createdAt_asc';
  };
}) {
  const { historyFrom } = await enforcePlanRules({ userId: opts.userId, userPlan: opts.userPlan });

  const filter: any = { userId: new Types.ObjectId(opts.userId), isDeleted: false };
  if (opts.query.status) filter.status = opts.query.status;
  if (historyFrom) filter.createdAt = { $gte: historyFrom };

  if (opts.query.q) {
    filter.$or = [
      { invoiceNumber: { $regex: opts.query.q, $options: 'i' } },
      { 'to.name': { $regex: opts.query.q, $options: 'i' } },
    ];
  }

  const sort = (opts.query.sort === 'createdAt_asc' ? { createdAt: 1 } : { createdAt: -1 }) as any;
  const skip = (opts.query.page - 1) * opts.query.limit;

  const [total, items] = await Promise.all([
    Invoice.countDocuments(filter),
    Invoice.find(filter).sort(sort).skip(skip).limit(opts.query.limit).lean(),
  ]);

  return { total, items };
}

export async function softDeleteInvoice(userId: string, invoiceId: string) {
  const updated = await Invoice.findOneAndUpdate(
    { _id: new Types.ObjectId(invoiceId), userId: new Types.ObjectId(userId), isDeleted: false },
    { isDeleted: true, deletedAt: new Date() },
    { returnDocument: 'after' }
  ).lean();

  if (!updated) throw Object.assign(new Error('Not found'), { statusCode: 404, code: 'NOT_FOUND' });
  return updated;
}

export async function restoreInvoice(userId: string, invoiceId: string) {
  const updated = await Invoice.findOneAndUpdate(
    { _id: new Types.ObjectId(invoiceId), userId: new Types.ObjectId(userId), isDeleted: true },
    { isDeleted: false, deletedAt: undefined, status: 'draft' },
    { returnDocument: 'after' }
  ).lean();

  if (!updated) throw Object.assign(new Error('Not found'), { statusCode: 404, code: 'NOT_FOUND' });
  return updated;
}

export async function permanentlyDeleteInvoice(userId: string, invoiceId: string) {
  const deleted = await Invoice.deleteOne({
    _id: new Types.ObjectId(invoiceId),
    userId: new Types.ObjectId(userId),
    isDeleted: true,
  });
  if (deleted.deletedCount !== 1) throw Object.assign(new Error('Not found'), { statusCode: 404, code: 'NOT_FOUND' });
}

export async function updateInvoice(userId: string, invoiceId: string, patch: any) {
  const existing = await Invoice.findOne({ _id: new Types.ObjectId(invoiceId), userId: new Types.ObjectId(userId), isDeleted: false });
  if (!existing) throw Object.assign(new Error('Not found'), { statusCode: 404, code: 'NOT_FOUND' });

  if (existing.status !== 'draft') {
    throw Object.assign(new Error('Only draft invoices can be edited'), { statusCode: 400, code: 'INVALID_REQUEST' });
  }

  if (patch.lineItems || patch.taxPercent !== undefined || patch.discount) {
    const lineItems = (patch.lineItems ?? existing.lineItems).map((li: any) => ({
      description: li.description,
      qty: li.qty,
      unitPrice: li.unitPrice,
      total: round2(li.qty * li.unitPrice),
    }));
    existing.lineItems = lineItems as any;
    existing.taxPercent = patch.taxPercent ?? existing.taxPercent;
    existing.discount = patch.discount ?? existing.discount;
    existing.totals = computeTotals({
      lineItems,
      taxPercent: existing.taxPercent,
      discount: existing.discount as any,
    }) as any;
  }

  const fields = ['invoiceNumber','templateId','font','colorScheme','from','to','issueDate','dueDate','currency','notes','terms','signatureData'] as const;
  for (const f of fields) {
    if (patch[f] !== undefined) (existing as any)[f] = patch[f];
  }

  await existing.save();
  return existing.toObject();
}

export async function changeStatus(userId: string, invoiceId: string, status: 'draft' | 'published' | 'archived') {
  const updated = await Invoice.findOneAndUpdate(
    { _id: new Types.ObjectId(invoiceId), userId: new Types.ObjectId(userId), isDeleted: false },
    { status },
    { returnDocument: 'after' }
  ).lean();
  if (!updated) throw Object.assign(new Error('Not found'), { statusCode: 404, code: 'NOT_FOUND' });
  return updated;
}

export async function duplicateInvoice(userId: string, userPlan: 'free' | 'pro', invoiceId: string) {
  const existing = await Invoice.findOne({
    _id: new Types.ObjectId(invoiceId),
    userId: new Types.ObjectId(userId),
    isDeleted: false,
  }).lean();
  if (!existing) throw Object.assign(new Error('Not found'), { statusCode: 404, code: 'NOT_FOUND' });

  const allowed = await canCreateInvoice({ userId, userPlan });
  if (!allowed.ok) throw Object.assign(new Error('Free plan limit reached'), { statusCode: 403, code: 'FORBIDDEN' });

  const invoiceNumber = await nextInvoiceNumber(userId, new Date());
  const doc = await Invoice.create({
    ...existing,
    _id: undefined,
    invoiceNumber,
    status: 'draft',
    isDeleted: false,
    deletedAt: undefined,
    createdAt: undefined,
    updatedAt: undefined,
  } as any);
  return doc.toObject();
}

