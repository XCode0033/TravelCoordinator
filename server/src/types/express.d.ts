import 'express';

declare global {
  namespace Express {
    interface User {
      user_id: number;
    }
  }
}
