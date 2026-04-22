import type { UserPlan } from '../modules/users/user.model';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        plan: UserPlan;
      };
    }
  }
}

export {};

