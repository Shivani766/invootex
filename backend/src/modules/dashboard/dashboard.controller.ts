import type { RequestHandler } from 'express';

import { Types } from 'mongoose';

import { Invoice } from '../invoices/invoice.model';
import { getUserById } from '../users/user.service';

export const summary: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw Object.assign(new Error('Unauthorized'), { statusCode: 401, code: 'UNAUTHORIZED' });
    const user = await getUserById(userId);
    if (!user) throw Object.assign(new Error('Unauthorized'), { statusCode: 401, code: 'UNAUTHORIZED' });

    const match: any = { userId: new Types.ObjectId(userId), isDeleted: false };
    if (user.plan === 'free') {
      match.createdAt = { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) };
    }

    const [counts, recent] = await Promise.all([
      Invoice.aggregate([
        { $match: match },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalBilled: { $sum: '$totals.grandTotal' },
          },
        },
      ]),
      Invoice.find(match).sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    const byStatus = Object.fromEntries(counts.map((c: any) => [c._id, c.count]));
    const totalInvoices = counts.reduce((sum: number, c: any) => sum + c.count, 0);
    const totalBilledAmount = counts.reduce((sum: number, c: any) => sum + (c.totalBilled ?? 0), 0);

    return res.json({
      success: true,
      data: {
        stats: {
          totalInvoices,
          totalBilledAmount,
          draftCount: byStatus.draft ?? 0,
          archivedCount: byStatus.archived ?? 0,
        },
        recent,
      },
    });
  } catch (err) {
    next(err);
  }
};

