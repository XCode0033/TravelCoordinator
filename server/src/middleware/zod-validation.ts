import type { Request, Response, NextFunction } from 'express';
import type { ZodType } from 'zod';

export function validateBody(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ error: result.error.issues.map(i => i.message).join(', ') });
      return;
    }
    req.body = result.data; // replaces req.body with the parsed/cleaned version
    next();
  };
}

export function validateExpense(schema:ZodType) {
  return (req: Request, res:Response, next:NextFunction) => {
    const result = schema.safeParse(req.body)
    if(!result.success){
      res.status(400).json({error: result.error.issues.map(i => i.message).join(', ')})
      return;
    }
    req.body = result.data
    next();
  }
}