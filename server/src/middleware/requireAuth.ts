import jwt from 'jsonwebtoken'
import type { Request, Response, NextFunction } from 'express'
import cookieParser from 'cookie-parser'
type User =  {
    user_id: number,
    display_name: string,
    email: string,
    password:string,
}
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
        req.user = decoded
        return next();
    })
   
    }
