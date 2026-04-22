import type { RequestHandler } from 'express';

import { getUserById } from '../users/user.service';
import { listTemplatesForPlan } from './template.service';

export const listTemplates: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw Object.assign(new Error('Unauthorized'), { statusCode: 401, code: 'UNAUTHORIZED' });

    const user = await getUserById(userId);
    if (!user) throw Object.assign(new Error('Unauthorized'), { statusCode: 401, code: 'UNAUTHORIZED' });

    const templates = await listTemplatesForPlan(user.plan);
    return res.json({
      success: true,
      data: templates.map((t: any) => ({
        id: String(t._id),
        name: t.name,
        slug: t.slug,
        previewUrl: t.previewUrl,
        availableOnPlan: t.availableOnPlan,
        defaultFont: t.defaultFont,
        defaultColorScheme: t.defaultColorScheme,
      })),
    });
  } catch (err) {
    next(err);
  }
};

