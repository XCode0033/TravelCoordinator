
import type {RequestHandler}  from 'express';
import { pool } from '../config/db.js';
export const getExpenses:RequestHandler = async(req,res) => {
    const user_id = req.user?.user_id
    try{
        if(!user_id){ // or === 0?
            console.log('Could not find user by id.')
            res.status(400).json({message:'Could not find user by id'})
            return;
        };

        const expenses = await pool.query(`
           SELECT * 
           FROM expenses
           WHERE created_by = $1
           `, [req.user?.user_id])
   

           res.status(200).json({expenses: expenses.rows})
           console.log('User has accessed expenses!')
    }catch(error){
        res.status(500).json({error:'Internal server error from getExpenses catch.'})
        return;
    };
};

// start with displaying just personal expenses