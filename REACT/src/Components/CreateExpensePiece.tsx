import type { Expense } from "../../../types/expenseType";
import { useEffect,useState } from "react";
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
    expense:Expense,
    onSubmit: () => void;
}
const CreateExpensePiece = ({expense, onSubmit}:Props) => {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)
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
                        description:expense.description,
                        amount: expense.amount,
                        currency: expense.currency,
                        location: expense.location,
                        priority: expense.priority,
                        name: expense.name,
                        paid_by: expense.paid_by,
                    })   
                })
                const data = await res.json()
                if(!res.ok){
                    console.log('Error creating')
                    setError(data.error ?? 'Could not create expense.')
                    return
                }

            }catch(error){
                console.error('create expense failed', err)
                setError('Something went wrong, Please try again')
            }finally{
                setIsLoading(false)
            }
            onSubmit()
        }
    return (  );
}
 
export default CreateExpensePiece;