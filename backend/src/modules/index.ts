import { Router } from 'express';

import { authRouter } from './auth/auth.routes';
import { dashboardRouter } from './dashboard/dashboard.routes';
import { invoiceRouter } from './invoices/invoice.routes';
import { templateRouter } from './templates/template.routes';
import { trashRouter } from './trash/trash.routes';
import { userRouter } from './users/user.routes';

export const apiV1Router = Router();

apiV1Router.use('/auth', authRouter);
apiV1Router.use('/dashboard', dashboardRouter);
apiV1Router.use('/templates', templateRouter);
apiV1Router.use('/invoices', invoiceRouter);
apiV1Router.use('/trash', trashRouter);
apiV1Router.use('/users', userRouter);

