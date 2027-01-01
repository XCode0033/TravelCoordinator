
import type {RequestHandler}  from 'express';
import { pool } from '../config/db.js';
export const getExpenses:RequestHandler = async(req,res) => {
    const user_id = req.user?.user_id
    try{
        if(!user_id){ 
            console.log('Could not find user by id.')
            res.status(401).json({error:'Could not find user by id'})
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
    const user_id = req.user?.user_id; 
    if(!user_id){ // 
        console.log('Could not find user by id')
        res.status(401).json({error:'Could not find user by id'})
        return;
    }
    const {paid_by, description, amount, currency,location,priority,name} = req.body
    try{
        const createExpense = await pool.query(`
            INSERT INTO expenses(created_by, paid_by, description, amount, currency, location, priority, name)
            VALUES($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING*
            `, [user_id, paid_by, description, amount, currency, location, priority, name])

            if(createExpense.rows.length === 0) { 
                console.log('Expense not added')
                res.status(404).json({error:'Error adding expense.'})
                return;
            }
        const newExpense = createExpense.rows[0] 

       return res.status(201).json({expense: newExpense}) 
    }catch(error){
        console.log('createPersonalExpense catch block error.')
        res.status(500).json({error: 'Internal server error'})
        return
    }

    
}
export const findPersonalExpenseById:RequestHandler<{id:string}> = async(req,res) => {
    const user_id = req.user?.user_id
    if(!user_id){
        console.log('Could not find user by id')
        return res.status(401).json({error:'Could not find user by id.'})
    }

    const personalExpense_id = req.params.id

    try{ 
        const findById = await pool.query(`
                SELECT *
                FROM expenses
                WHERE expense_id = $1 AND created_by = $2
                `, [personalExpense_id, user_id])
        console.log('Found expense_id:', personalExpense_id, 'owned by user: ', user_id)

        
        if(findById.rows.length === 0){
            console.log('No expense found by id of: ', personalExpense_id)
            return res.status(404).json({error:'No expense found by that id.'})
        }
        const expense = findById.rows[0]

        return res.status(200).json({expense:expense})
    }catch(error){
        console.log('findPersonalExpense catch block error. 500')
        return res.status(500).json({error:'Internal Server Error.'})
    }
}


export const patchPersonalExpense:RequestHandler<{id:string}> = async(req, res) => {
    const user_id = req.user?.user_id
    if(!user_id){
        console.log('Could not find user by id')
        return res.status(401).json({error:"Could not find user by id."})
    }
    
    const personalExpense_id = req.params.id
    
    const {description, amount, currency, location, priority, paid_by, name} = req.body
    try{
        const patch = await pool.query(`
            UPDATE expenses
                SET
                description = COALESCE($1, description),
                amount      = COALESCE($2, amount),
                currency    = COALESCE($3, currency),
                location    = COALESCE($4, location),
                priority    = COALESCE($5, priority),
                paid_by     = COALESCE($6, paid_by),
                name        = COALESCE($7, name)
                WHERE created_by = $8 AND expense_id = $9
                RETURNING *
            `, [description, amount, currency, location, priority, paid_by, name, user_id, personalExpense_id])

        if(patch.rows.length === 0){
            console.log('Could not find expense by id')
            return res.status(404).json({error:"Could not find expense by id."})
        }

        console.log('Patch success!')
        return res.status(200).json({updated_expense:patch.rows[0]})
    }catch(error){
        console.log('patchPersonal expense catch block error 500')
        return res.status(500).json({error:'Internal Server Error.'})
    }
    
}
export const deletePersonalExpense:RequestHandler = async(req,res) => {
    const user_id = req.user?.user_id
    if(!user_id){
        console.log('Could not find user by id')
        return res.status(401).json({error:'Could not find user by id.'})
    }

    const personalExpense_id = req.params.id
    try{
        const findPersonalExpense = await pool.query(`
            SELECT expense_id FROM expenses
            WHERE expense_id = $1 AND created_by = $2
            `, [personalExpense_id, user_id])
        if(findPersonalExpense.rows.length != 0) {
            const deletePersonalExpense = await pool.query(`
                DELETE FROM expenses
                WHERE expense_id = $1 AND created_by = $2
                RETURNING*
                `, [personalExpense_id, user_id])
            const deletedPersonalExpense = deletePersonalExpense.rows[0]
            console.log(`Expense with id of ${personalExpense_id}, has been deleted by user: ${user_id}`)
            return res.status(200).json({message:'expense successfully deleted!', deletedExpense:deletedPersonalExpense})
            
        }else{

            console.log('No expense found by id of ', personalExpense_id)
            return res.status(404).json({error:'No expense found by that id'})
        }
    }catch(error){

        console.log('deleteExpense catch block error. 500')
        return res.status(500).json({error:'Internal Server Error.'})
    }


}