import { useState, useEffect } from "react";
import type {Expense} from '../../../types/expenseType'
import { useAuth } from "../AuthContext";
import { API_URL } from "../../tools/API_URL";
import ExpenseBlock from "../Components/ExpenseBlock";
import CreateExpensePiece from "../Components/CreateExpensePiece";
import { useSearchParams } from "react-router-dom";



// -------------------
const Expenses = () => {
    // General states that exist regardless of context, will keep depending on how I handle delete, patch and by ID
const [expenses, setExpenses] = useState<Expense[]>([])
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
const [searchParams] = useSearchParams();
const afterDeleteById = searchParams.get('deletedById') === 'true';
const [message, setMessage] = useState<string | null>(null)
const [deleteByIdMessage, setDeleteByIdMessage] = useState(afterDeleteById)
useEffect(() => {
    async function loadExpenses() {
        setMessage(null)
        setIsLoading(true)
        setError(null)
        try{
            const res = await fetch(`${API_URL}/api/me/expenses`, {
                credentials:'include'
            })
            const data = await res.json() // so the setError can recieve a message.
            if(!res.ok){
                setError(data.error ?? 'Could not load data.')
                console.log('Could not load data from loadExpenses block.')
                return
            }
            setExpenses(data.expenses)
        }catch(error){
            console.error('Session failed: ', error)
            setError('Session failed')
        }finally{
            setIsLoading(false)
        }
    }
    
    loadExpenses()
    
}, []) 

function handleExpenseCreated(newExpense:Expense){
    setExpenses((prev) => [...prev, newExpense])
}

function handleExpensePatched(updatedExpense:Expense){
    setExpenses((prev) => prev.map((expense) => expense.expense_id === updatedExpense.expense_id ? updatedExpense : expense))
}

async function handleDelete(id:number){
    setError(null)
    setIsLoading(true)
    try{
        const res = await fetch(`${API_URL}/api/me/deletePersonalExpense/${id}`, { 
            credentials:'include',
            method:'DELETE'
        })

        const data = await res.json()
        if(!res.ok){
            console.log('Error deleting.')
            setError(data.error ?? 'Could not delete.')
            return;
        };
    
        setExpenses((prev) => prev.filter((expense) => expense.expense_id !== id))
        setMessage('Expense deleted.')
    }catch(error){
        console.log('Delete expense error')
        setError('Something went wrong')
    }finally{
        setIsLoading(false)
    }

}

useEffect(() => {
    if(!message) return;
    const timer = setTimeout(() => {
        setMessage(null)
    }, 3000)
    return () => clearTimeout(timer)
}, [message])


useEffect(() => {
    if(!deleteByIdMessage) return;
    const timer = setTimeout(() => {
        setDeleteByIdMessage(false)
    }, 3000)
    return () => clearTimeout(timer)
}, [deleteByIdMessage])
return ( 
<>
{
    
}
    <div>
        {
            deleteByIdMessage && 
                <p className="text-green-600">Expense deleted</p>
            
        }
        {message && <p className="text-green-600">{message}</p>}
        <h1>Expenses</h1>

    <div id="createExpensePiece" className="bg-gray-400">
        <CreateExpensePiece 
        onSubmit={handleExpenseCreated}
        />
    </div>
    <div>
        <p>All expenses</p>
    </div>
    <div >
   {expenses.map((expense) => (
    <ExpenseBlock 
    key={expense.expense_id}
    expense={expense}
    onDelete={handleDelete}
    onPatch={handleExpensePatched}
    showInspectLink={true}
    />
   ))}
    </div>

    </div>
    
</> );
}
 
export default Expenses;





