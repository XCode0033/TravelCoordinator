import { Router } from "express";
import jwt from 'jsonwebtoken'
import { register, login } from "../controllers/authControllers.js";
import { validateBody } from "../middleware/zod-validation.js";
import { loginSchema, registerSchema } from "../schemas/accessSchemas.js";
const router = Router();





router.post('/auth/register', validateBody(registerSchema), register)
router.post('/auth/login', validateBody(loginSchema), login)




export default router;