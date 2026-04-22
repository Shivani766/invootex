import type { RequestHandler } from 'express';

import { getUserById } from '../users/user.service';
import {
  changeStatus,
  createInvoice,
  duplicateInvoice,
  listInvoices,
  softDeleteInvoice,
  updateInvoice,
} from './invoice.service';
import { changeStatusBodySchema, createInvoiceBodySchema, idParamsSchema, listInvoicesQuerySchema, updateInvoiceBodySchema } from './invoice.schema';
import { Invoice } from './invoice.model';

export const list: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw Object.assign(new Error('Unauthorized'), { statusCode: 401, code: 'UNAUTHORIZED' });
    const user = await getUserById(userId);
    if (!user) throw Object.assign(new Error('Unauthorized'), { statusCode: 401, code: 'UNAUTHORIZED' });

    const query = listInvoicesQuerySchema.parse(req.query);
    const { total, items } = await listInvoices({ userId, userPlan: user.plan, query });
    return res.json({
      success: true,
      data: items,
      pagination: {
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.ceil(total / query.limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

export const create: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw Object.assign(new Error('Unauthorized'), { statusCode: 401, code: 'UNAUTHORIZED' });
    const user = await getUserById(userId);
    if (!user) throw Object.assign(new Error('Unauthorized'), { statusCode: 401, code: 'UNAUTHORIZED' });

    const body = createInvoiceBodySchema.parse(req.body);
    const invoice = await createInvoice({ userId, userPlan: user.plan, body });
    return res.status(201).json({ success: true, data: invoice });
  } catch (err) {
    next(err);
  }
};

export const getOne: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw Object.assign(new Error('Unauthorized'), { statusCode: 401, code: 'UNAUTHORIZED' });
    const params = idParamsSchema.parse(req.params);

    const invoice = await Invoice.findOne({ _id: params.id, userId, isDeleted: false }).lean();
    if (!invoice) throw Object.assign(new Error('Not found'), { statusCode: 404, code: 'NOT_FOUND' });
    return res.json({ success: true, data: invoice });
  } catch (err) {
    next(err);
  }
};

export const patch: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw Object.assign(new Error('Unauthorized'), { statusCode: 401, code: 'UNAUTHORIZED' });
    const params = idParamsSchema.parse(req.params);
    const body = updateInvoiceBodySchema.parse(req.body);

    const invoice = await updateInvoice(userId, params.id, body);
    return res.json({ success: true, data: invoice });
  } catch (err) {
    next(err);
  }
};

export const patchStatus: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw Object.assign(new Error('Unauthorized'), { statusCode: 401, code: 'UNAUTHORIZED' });
    const params = idParamsSchema.parse(req.params);
    const body = changeStatusBodySchema.parse(req.body);

    const invoice = await changeStatus(userId, params.id, body.status);
    return res.json({ success: true, data: invoice });
  } catch (err) {
    next(err);
  }
};

export const remove: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw Object.assign(new Error('Unauthorized'), { statusCode: 401, code: 'UNAUTHORIZED' });
    const params = idParamsSchema.parse(req.params);

    const invoice = await softDeleteInvoice(userId, params.id);
    return res.json({ success: true, data: invoice });
  } catch (err) {
    next(err);
  }
};

export const duplicate: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw Object.assign(new Error('Unauthorized'), { statusCode: 401, code: 'UNAUTHORIZED' });
    const user = await getUserById(userId);
    if (!user) throw Object.assign(new Error('Unauthorized'), { statusCode: 401, code: 'UNAUTHORIZED' });
    const params = idParamsSchema.parse(req.params);

    const invoice = await duplicateInvoice(userId, user.plan, params.id);
    return res.status(201).json({ success: true, data: invoice });
  } catch (err) {
    next(err);
  }
};

export const pdf: RequestHandler = async (_req, _res, next) => {
  next(Object.assign(new Error('PDF endpoint not implemented yet'), { statusCode: 501, code: 'NOT_IMPLEMENTED' }));
};

