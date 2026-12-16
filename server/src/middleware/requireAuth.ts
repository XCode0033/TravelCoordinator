import jwt from 'jsonwebtoken'
import type { Request, Response, NextFunction } from 'express'
import cookieParser from 'cookie-parser'

export function verifyAuth(req:Request, res:Response, next:NextFunction) {
    const token = req.cookies.token
    if(!token){return res.status(401).json({message:'Unauthorized: missing token!'})}
    const JWT_SECRET = process.env.JWT_SECRET
    if(!JWT_SECRET){throw new Error('JWT_SECRET is not set.')}
    jwt.verify(token, JWT_SECRET , function(err: jwt.VerifyErrors | null, decoded: jwt.JwtPayload | string | undefined) {
        if(err) {
            res.status(400).json({
                name: err.name,
                message:err.message
            })
            return;
        }
        if (typeof decoded !== 'object' || decoded === null || typeof decoded.user_id !== 'number') {
            res.status(400).json({ message: 'Invalid token payload' })
            return;
        }
        req.user = { user_id: decoded.user_id }
        return next();
    })
   
    }
