
import type {RequestHandler}  from 'express';
import { pool } from '../config/db.js';
export const getExpenses:RequestHandler = async(req,res) => {
    const user_id = req.user?.user_id
    try{
        if(!user_id){ // or === 0?
            console.log('Could not find user by id.')
            res.status(401).json({message:'Could not find user by id'})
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

export const createPersonalExpense: RequestHandler = async(req, res) => {
    const user_id = req.user?.user_id; // getting the user_id to target specific user
    if(!user_id){ // if there is no id, an unknown id, or anything but the valid ID in the required circumstance, it give's an error.
        console.log('Could not find user by id')
        res.status(401).json({error:'Could not find user by id'})
        return;
    }
    const {paid_by, description, amount, currency,location,priority} = req.body // I believe I need to make them optional, i htink using ? but i don't know the syntax.
    try{
        const createExpense = await pool.query(`
            INSERT INTO expenses(created_by, paid_by, description, amount, currency, location, priority)
            VALUES($1, $2, $3, $4, $5, $6, $7)
            RETURNING*
            `, [user_id, paid_by, description, amount, currency, location, priority]) // 7 placeholders because user ID gets inserted too

            if(createExpense.rows.length === 0) { // if a row was not created give an error
                console.log('Expense not added')
                res.status(404).json({error:'Error adding expense.'})
                return;
            }
        const newExpense = createExpense.rows[0] // if a row was created put it in 'new expense'

       return res.status(201).json({expense: newExpense}) // give new expense back
    }catch(error){
        console.log('createPersonalExpense catch block error.')
        res.status(500).json({error: 'Internal server error'})
        return
    }

    
}