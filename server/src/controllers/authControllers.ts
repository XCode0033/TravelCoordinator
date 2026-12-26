import express from 'express';
import type {RequestHandler} from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';

const saltRounds = 10;

export const me:RequestHandler = async (req, res) => {
    const user_id = req.user?.user_id
    if(!user_id){
        return res.status(401).json({error:'Could not find user by id.'})
    }
    try{
        const result = await pool.query(
            `SELECT user_id, email, display_name FROM users WHERE user_id = $1`,
            [user_id]
        )
        const user = result.rows[0]
        if(!user){
            return res.status(404).json({error:'User not found.'})
        }
        return res.status(200).json({user})
    }catch(err){
        res.status(500).json({error:'Internal server error from me'})
        console.log(`Console logged error: ${err}`)
        return;
    }
}

export const googleCallback:RequestHandler = async (req, res) => {
    const user = req.user as { user_id: number };

    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) {
        throw new Error('JWT_SECRET is not set');
    }

    const jwtToken = jwt.sign(
        { user_id: user.user_id },
        JWT_SECRET,
        { expiresIn: '7d' }
    )

    res.cookie('token', jwtToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000
    })

    res.redirect(`${process.env.FRONTEND_URL}/home`)
}

// ---------- App Auth
export const register:RequestHandler = async (req, res) => {
    const {email, password, display_name} = req.body
    const hash = await bcrypt.hash(password, saltRounds)
    try{
        const result = await pool.query(
            `
            INSERT INTO users (email, password_hash, display_name)
            VALUES ($1, $2, $3)
            RETURNING user_id, email, display_name
            `, [email, hash, display_name]
        );

        const newUser = result.rows[0]
       
        
        res.status(201).json({user:newUser})
    }catch(err:any){
        if(err.code === '23505'){
            res.status(409).json({error:'Email already exists'})
            return;
        }
        console.error('Registration error: ', err)
        res.status(500).json({error:'Internal server error. Catch:Register'})
        return;
    }
}



export const login:RequestHandler = async (req,res) => {
    const {email, password} = req.body // display name because the table requires it. I'm unsure if i need it here.
    
    try{
            const attempt = await pool.query(
                `
                SELECT
                user_id, email, display_name, password_hash
                FROM users
                WHERE email = $1
                `, [email]
            );


            const user = attempt.rows[0];
            if(!user) {
                return res.status(401).json({error:'invalid email or password'})
            }

            const isMatch = await bcrypt.compare(password, attempt.rows[0].password_hash)

            if(!isMatch) {
                return res.status(401).json({error:'Invalid email or password'})
            }

            const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is not set');
}
            const jwtToken = jwt.sign(
                {user_id: user.user_id}, 
                JWT_SECRET, 
                {expiresIn: '7d'})

                
                res.cookie('token', jwtToken, {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === 'production',
                    sameSite:'lax',
                    maxAge: 7 * 24 * 60 * 60 * 1000
                })
            const {password_hash, ...safeUser} = user
            return res.status(200).json({user: safeUser})
        }catch(err){

        res.status(500).json({error:'Internal server error from login'})
        console.log(`Console logged error: ${err}`)
        return;
    }
}
// ---------


// External Auth

export const google:RequestHandler = (req, res) => {
    res.status(200)
    return;
}






//------------


export const findGmail:RequestHandler = async(req,res) => {
    
}







export const logout:RequestHandler = async(req, res) => {
    try {
        res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite:'lax',
        })
        
        res.status(200).json({message: "Logged out successfully"})
    }catch(err){
        res.status(500).json({error:'Logout failed. server'})
        return;
    }

    
}



