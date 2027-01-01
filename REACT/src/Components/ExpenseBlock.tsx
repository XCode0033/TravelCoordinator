import type { Expense } from "../../../types/expenseType";
import { Link } from "react-router-dom";
import { useState } from "react";
import { API_URL } from "../../tools/API_URL";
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

interface Props {
    expense:Expense
    onDelete:(id:number) => void;
    onPatch:(updatedExpense:Expense) => void;
    showInspectLink: boolean;
}
const ExpenseBlock = ({expense, onDelete, onPatch, showInspectLink}:Props) => {
    const [isEditing, setIsEditing] = useState<boolean>(false)
    const [isLoading, setIsLoading] = useState<boolean>(false)
    const [error, setError] = useState<string | null>(null)

    const [name, setName] = useState<string>(expense.name)
    const [description, setDescription] = useState<string>(expense.description ?? '')
    const [amount, setAmount] = useState<number | undefined>(expense.amount)
    const [currency, setCurrency] = useState<string>(expense.currency)
    const [location, setLocation] = useState<string>(expense.location ?? '')
    const [priority, setPriority] = useState<'none' | 'low' | 'medium' | 'high' | 'highest'>(expense.priority)

    function cancelEdit(){
        setName(expense.name)
        setDescription(expense.description ?? '')
        setAmount(expense.amount)
        setCurrency(expense.currency)
        setLocation(expense.location ?? '')
        setPriority(expense.priority)
        setError(null)
        setIsEditing(false)
    }

    async function handlePatch(){
        setError(null)
        setIsLoading(true)
        try{
            const res = await fetch(`${API_URL}/api/me/patchPersonalExpense/${expense.expense_id}`, {
                credentials:'include',
                method:'PATCH',
                headers: {
                    "Content-Type":"application/json"
                },
                body: JSON.stringify({
                    name,
                    description: description || null,
                    amount,
                    currency,
                    location: location || null,
                    priority,
                })
            })
            const data = await res.json()
            if(!res.ok){
                setError(data.error ?? 'Could not update expense.')
                return
            }
            onPatch(data.updated_expense)
            setIsEditing(false)
        }catch(err){
            console.error('patch expense failed', err)
            setError('Something went wrong. Please try again.')
        }finally{
            setIsLoading(false)
        }
    }

    if(isEditing){
        return (
            <div className="bg-gray-700 text-white font-bold my-3 py-2">
                <input className="bg-green-500 p-1 rounded-xl m-1"
                placeholder="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                />
                <select className="bg-green-500 p-1 rounded-xl m-1"
                value={priority}
                onChange={(e) => setPriority(e.target.value as
                    'none' |
                    'low' |
                    'medium' |
                    'high' |
                    'highest'
                )}>
                    <option value={"none"}>None</option>
                    <option value={"low"}>Low</option>
                    <option value={"medium"}>Medium</option>
                    <option value={"high"}>High</option>
                    <option value={"highest"}>Highest</option>
                </select>
                <input className="bg-green-500 p-1 rounded-xl m-1"
                placeholder="Amount"
                type="number"
                value={amount ?? ''}
                onChange={(e) => setAmount(e.target.value === '' ? undefined : Number(e.target.value))}
                />
                <textarea className="bg-green-500 p-1 rounded-xl m-1"
                placeholder="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                />
                <input className="bg-green-500 p-1 rounded-xl m-1"
                placeholder="Currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                />
                <input className="bg-green-500 p-1 rounded-xl m-1"
                placeholder="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                />

                {error && <p className="text-red-500">{error}</p>}

                <button type="button" disabled={isLoading} onClick={handlePatch} className="bg-blue-500 text-white m-1 px-2 rounded">
                    {isLoading ? 'Saving...' : 'Save'}
                </button>
                <button type="button" disabled={isLoading} onClick={cancelEdit} className="bg-gray-500 text-white m-1 px-2 rounded">
                    Cancel
                </button>
            </div>
        )
    }

    return (
        <>

        <div className="bg-gray-700 text-white font-bold my-3 py-2">
            <h3 id="name">{expense.name}</h3>
            <p id="priority">{expense.priority}</p>
            <p id="amount">${expense.amount}</p>
            <p id="description">{expense.description}</p>
            <p id="currency">{expense.currency}</p>
            <p id="location">Where:{expense.location}</p>
            {
                showInspectLink &&
            <Link to={`/expenses/${expense.expense_id}`} className="mr-2">Inspect</Link>
            }
            <button onClick={() => setIsEditing(true)} className="bg-blue-500 text-white mr-2">Edit</button>
            <button onClick={() => onDelete(expense.expense_id)} className="bg-red-500 text-white">Delete</button>
        </div>
        </>
     );
}

export default ExpenseBlock;
