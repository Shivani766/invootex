import { Router } from 'express';

import { requireAuth } from '../../middleware/requireAuth';

import { deleteMe, exportMe, getMe, patchMe } from './user.controller';

export const userRouter = Router();

userRouter.get('/me', requireAuth, getMe);
userRouter.patch('/me', requireAuth, patchMe);
userRouter.delete('/me', requireAuth, deleteMe);
userRouter.get('/me/export', requireAuth, exportMe);

