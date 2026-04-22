import type { RequestHandler } from 'express';

import { Types } from 'mongoose';

import { Invoice } from '../invoices/invoice.model';
import { restoreInvoice, permanentlyDeleteInvoice } from '../invoices/invoice.service';
import { deleteTrashBodySchema, idParamsSchema } from './trash.schema';

export const listTrash: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw Object.assign(new Error('Unauthorized'), { statusCode: 401, code: 'UNAUTHORIZED' });

    const items = await Invoice.find({ userId: new Types.ObjectId(userId), isDeleted: true }).sort({ deletedAt: -1 }).lean();
    return res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
};

export const restore: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw Object.assign(new Error('Unauthorized'), { statusCode: 401, code: 'UNAUTHORIZED' });
    const params = idParamsSchema.parse(req.params);

    const invoice = await restoreInvoice(userId, params.id);
    return res.json({ success: true, data: invoice });
  } catch (err) {
    next(err);
  }
};

export const permanentlyDelete: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw Object.assign(new Error('Unauthorized'), { statusCode: 401, code: 'UNAUTHORIZED' });
    const params = idParamsSchema.parse(req.params);
    deleteTrashBodySchema.parse(req.body);

    await permanentlyDeleteInvoice(userId, params.id);
    return res.json({ success: true, data: { ok: true } });
  } catch (err) {
    next(err);
  }
};

