import type { Expense } from "../../../types/expenseType";
import { useEffect,useState } from "react";
import { API_URL } from "../../tools/API_URL";
import type { ReactFormState } from "react-dom/client";
import { useAuth } from "../AuthContext";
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
    onSubmit: (newExpense: Expense) => void;
}
const CreateExpensePiece = ({onSubmit}:Props) => {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [description, setDescription] = useState<string>('')
  const [amount, setAmount] = useState<number>()
  const [currency, setCurrency] = useState<string>('USD')
  const [location, setLocation] = useState<string>('')
  const [name, setName] = useState<string>('Unnamed')
  const [priority, setPriority] = useState<'none' | 'low' | 'medium' | 'high' | 'highest'>('none')
  const {user} = useAuth()
  const [paid_by, setPaidBy] = useState<number | undefined>(user?.user_id)
  useEffect(() => {
  setPaidBy(user?.user_id)
}, [user])
        async function createExpense() {
            setError(null)
            setIsLoading(true)
            try{
                const res = await fetch(`${API_URL}/api/me/createPersonalExpense`, {
                    credentials:'include',
                    method:'POST',
                    headers: {
                        "Content-Type":"application/json"
                    },
                    body:JSON.stringify({
                        description:description || null,
                        amount: amount,
                        currency: currency,
                        location: location || null,
                        priority: priority,
                        name: name,
                        paid_by: paid_by,
                    })   
                })
                const data = await res.json()
                if(!res.ok){
                    console.log('Error creating')
                    setError(data.error ?? 'Could not create expense.')
                    return
                }

                onSubmit(data.expense)
            }catch(error){
                console.error('create expense failed', error)
                setError('Something went wrong, Please try again')
            }finally{
                setIsLoading(false)
            }
        }
    return (
        <>
        <div id="div">
            <form className="text-white" onSubmit={(e) => {e.preventDefault(); createExpense();}}>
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
                onChange={(e) => setLocation(e.target.value )}
                />

                {error && <p className="text-red-600">{error}</p>}

                <button type="button" disabled={isLoading} onClick={createExpense} className="bg-green-500 p-1 rounded-xl m-1">
                    {isLoading ? 'Creating...' : 'Create'}
                </button>
            </form>
        </div>
        </>
     );
}
 
export default CreateExpensePiece;