import ExpenseBlock from "../Components/ExpenseBlock";
import { useEffect, useState } from "react";
import { useAuth } from "../AuthContext";
import type { Expense } from "../../../types/expenseType";
import { API_URL } from "../../tools/API_URL";
import { useParams } from "react-router-dom";
import { useNavigate, Link } from "react-router-dom";
// This file will handle it's own state as it will be use for for PATCH as well. 
// In block patching instead of bringing up another separate page.

// Quick view of Expense:
// expense_id: number
// created_by: number
// paid_by: number
// name: string
// description: string | null
// amount: number
// currency: string
// location: string | null
// priority: 'none' | 'low' | 'medium' | 'high' | 'highest'
// is_estimated: boolean


const ExpenseId = () => {
      // General states that exist regardless of context, will keep depending on how I handle delete, patch and by ID
const [expense, setExpense] = useState<Expense | null>(null)
const [description, setDescription] = useState<string | null>('')
const [amount, setAmount] = useState<number>() // placeholder 0 until further notice
const [currency, setCurrency] = useState<string>('USD') // because usd is the default
const [location, setLocation] = useState<string | null>('')
const [name, setName] = useState<string>('Unnamed')
const [priority, setPriority] = useState<'none' | 'low' | 'medium' | 'high' | 'highest'>('none')
// ------
// States mainly for when there's parties involved
const [created_by, setCreatedBy] = useState<number>() //mainly used for party expenses.
const { user } = useAuth()
const [paid_by, setPaidBy] = useState<number | undefined>(user?.user_id)
const [is_estimated, setIsEstimated] = useState<boolean>(false)
// auxillary
const [isLoading, setIsLoading] = useState<boolean>(false)
const [error, setError] = useState<string | null>(null)
const {id} = useParams()
const navigate = useNavigate()
useEffect(() => {
    async function loadExpense(id:number){
        setIsLoading(true)
        setError(null)
        try{
            const res = await fetch(`${API_URL}/api/me/findPersonalExpenseById/${id}`, {
                credentials:'include',
                method:'GET'
            })
            const data = await res.json()

            if(!res.ok){
                console.log('Could not find by id')
                setError(data.error ?? 'Could not find by ID')
                return
            }

            setExpense(data.expense)
            
        }catch(error){
            setError('Something went wrong.')
            console.log('Find id catch block has an error: ', error)
        }finally{
            setIsLoading(false)
        }
    }
    loadExpense(Number(id))
}, [id])

    function handleByIdPatch(updatedExpense:Expense){
        setExpense(updatedExpense)
    }

    async function handleByIdDelete(id:number){ // temporary in file delete.
        setIsLoading(true)
        setError(null)
        try{
            const res = await fetch(`${API_URL}/api/me/deletePersonalExpense/${id}`, {
                credentials:'include',
                method:'DELETE'
            })
            const data = await res.json()
            
            if(!res.ok){
                console.log('Could not delete by id')
                setError(data.error ?? 'Could not delete by id')
                return;
            }
            setExpense(null)
            navigate('/expenses?deletedById=true')
        }catch(error){
            console.log('Something went wrong. delete from find by id catch block: ', error)
            setError('Something went wrong.')
        }finally{
            setIsLoading(false)
        }
    }
    return ( 
        <>
        <Link to={'/Expenses'}>Back to Expenses</Link>
        {isLoading && <p className="text-yellow">Loading...</p>}
        {error && <p className="text-red-500">{error}</p>}
        {expense && (
            <ExpenseBlock 
            key={expense?.expense_id}
            expense={expense}
            onDelete={handleByIdDelete}
            onPatch={handleByIdPatch}
            showInspectLink={false}
            />

        )}
        </>
     );
}
 
export default ExpenseId;