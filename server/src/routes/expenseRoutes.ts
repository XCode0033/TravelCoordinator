import {Router} from 'express'
const router = Router();
import { createPersonalExpense, deletePersonalExpense, findPersonalExpenseById, getExpenses } from '../controllers/expenses.js';
import { verifyAuth } from '../middleware/requireAuth.js';
import { validateBody } from '../middleware/zod-validation.js';
import { createPersonalExpenseValidate } from '../schemas/expenses.schema.js';
router.get('/me/expenses', (verifyAuth), getExpenses) 

router.post('/me/createPersonalExpense', (verifyAuth), validateBody(createPersonalExpenseValidate),createPersonalExpense )
router.delete('/me/deletePersonalExpense/:id', (verifyAuth), deletePersonalExpense)


router.get('/me/findPersonalExpenseById/:id', (verifyAuth), findPersonalExpenseById)

export default router;