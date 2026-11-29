import express from 'express';
import type {RequestHandler} from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
const saltRounds = 10;


export const register:RequestHandler = async (req, res) => {
    const {email, password} = req.body
    try{
        const user = await pool.query(`
            SELECT * FROM users
            WHERE email = $1
            `, [email]
        );
        if(user.rows[0].email != 0) { // <-- or res.rows.length since it needs to check the rows.
            console.log('Email already in use.')
            res.status(400).json({error:'duplicate email'})
            return;
        }
        bcrypt.hash(password, saltRounds, async function(err, hash) {
            const storedPassword = await pool.query(`
                INSERT INTO users (email, password_hash)
                VALUES $1, $2
                `, [email, hash])
        })

        res.status(201).json({user: user})
        return;
        

    }catch(err){
        res.status(500).json({error:'Internal server error. Catch:Register'})
    }
}