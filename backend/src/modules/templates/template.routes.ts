import { Router } from 'express';

import { requireAuth } from '../../middleware/requireAuth';
import { listTemplates } from './template.controller';

export const templateRouter = Router();

templateRouter.get('/', requireAuth, listTemplates);

