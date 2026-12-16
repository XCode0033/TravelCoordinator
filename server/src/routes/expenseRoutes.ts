import {Router} from 'express'
const router = Router();
import { getExpenses } from '../controllers/expenses.js';
import { verifyAuth } from '../middleware/requireAuth.js';
router.get('/auth/me/expenses', (verifyAuth), getExpenses) 





export default router;