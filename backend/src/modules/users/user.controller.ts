import type { RequestHandler } from 'express';

import { deleteMeBodySchema, updateMeBodySchema } from './user.schema';
import { getUserById, softDeleteUserById, updateUserById } from './user.service';

export const getMe: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw Object.assign(new Error('Unauthorized'), { statusCode: 401, code: 'UNAUTHORIZED' });

    const user = await getUserById(userId);
    if (!user) throw Object.assign(new Error('Not found'), { statusCode: 404, code: 'NOT_FOUND' });

    return res.json({
      success: true,
      data: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        plan: user.plan,
        signatureType: user.signatureType,
        signatureData: user.signatureData,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const patchMe: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw Object.assign(new Error('Unauthorized'), { statusCode: 401, code: 'UNAUTHORIZED' });

    const body = updateMeBodySchema.parse(req.body);
    const user = await updateUserById(userId, body);
    if (!user) throw Object.assign(new Error('Not found'), { statusCode: 404, code: 'NOT_FOUND' });

    return res.json({
      success: true,
      data: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        plan: user.plan,
        signatureType: user.signatureType,
        signatureData: user.signatureData,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const deleteMe: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw Object.assign(new Error('Unauthorized'), { statusCode: 401, code: 'UNAUTHORIZED' });

    deleteMeBodySchema.parse(req.body);

    await softDeleteUserById(userId);
    return res.json({ success: true, data: { ok: true } });
  } catch (err) {
    next(err);
  }
};

export const exportMe: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw Object.assign(new Error('Unauthorized'), { statusCode: 401, code: 'UNAUTHORIZED' });

    const user = await getUserById(userId);
    if (!user) throw Object.assign(new Error('Not found'), { statusCode: 404, code: 'NOT_FOUND' });

    const { Invoice } = await import('../invoices/invoice.model');
    const invoices = await Invoice.find({ userId: user._id }).sort({ createdAt: -1 }).lean();

    return res.json({
      success: true,
      data: {
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          plan: user.plan,
          signatureType: user.signatureType,
          signatureData: user.signatureData,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
        invoices,
      },
    });
  } catch (err) {
    next(err);
  }
};

