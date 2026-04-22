import { Router } from 'express';

import { requireAuth } from '../../middleware/requireAuth';
import { listTrash, permanentlyDelete, restore } from './trash.controller';

export const trashRouter = Router();

trashRouter.get('/', requireAuth, listTrash);
trashRouter.post('/:id/restore', requireAuth, restore);
trashRouter.delete('/:id', requireAuth, permanentlyDelete);

