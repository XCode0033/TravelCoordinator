import { Router } from "express";
import jwt from 'jsonwebtoken'
import { register, login, logout, me, googleCallback } from "../controllers/authControllers.js";
import { validateBody } from "../middleware/zod-validation.js";
import { loginSchema, registerSchema } from "../schemas/accessSchemas.js";
import { verifyAuth } from "../middleware/requireAuth.js";
import passport from "passport";
const router = Router();



router.get('/auth/me', (verifyAuth), me);
router.get('/auth/google',
    passport.authenticate('google', {scope: ['profile', 'email'], session: false})
)
router.get('/auth/google/callback',
    passport.authenticate('google', {failureRedirect: `${process.env.FRONTEND_URL}/login`, session: false}),
    googleCallback
)

router.post('/auth/register', validateBody(registerSchema), register)
router.post('/auth/login', validateBody(loginSchema), login)
router.post('/auth/logout', logout)




export default router;