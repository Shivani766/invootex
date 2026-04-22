import { Router } from 'express';

import { requireAuth } from '../../middleware/requireAuth';
import { create, duplicate, getOne, list, patch, patchStatus, pdf, remove } from './invoice.controller';

export const invoiceRouter = Router();

invoiceRouter.get('/', requireAuth, list);
invoiceRouter.post('/', requireAuth, create);
invoiceRouter.get('/:id', requireAuth, getOne);
invoiceRouter.patch('/:id', requireAuth, patch);
invoiceRouter.patch('/:id/status', requireAuth, patchStatus);
invoiceRouter.delete('/:id', requireAuth, remove);
invoiceRouter.post('/:id/duplicate', requireAuth, duplicate);
invoiceRouter.get('/:id/pdf', requireAuth, pdf);

