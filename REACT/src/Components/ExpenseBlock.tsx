import type { Expense } from "../../../types/expenseType";
import { Link } from "react-router-dom";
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
}
const ExpenseBlock = ({expense}:Props) => {
    return ( 
        <>
        <Link to={'/Expenses'} className="text-white">Expenses</Link>
        <div className="bg-gray-300 text-white font-bold">
            <h3 id="name">{expense.name}</h3>
            <p id="priority">{expense.priority}</p>
            <p id="amount">{expense.amount}</p>
            <p id="description">{expense.description}</p>
            <p id="currency">{expense.currency}</p>
            <p id="location">{expense.location}</p>
        </div>
        </>
     );
}
 
export default ExpenseBlock;