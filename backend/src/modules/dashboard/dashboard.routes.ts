import { Router } from 'express';

import { requireAuth } from '../../middleware/requireAuth';
import { summary } from './dashboard.controller';

export const dashboardRouter = Router();

dashboardRouter.get('/summary', requireAuth, summary);

