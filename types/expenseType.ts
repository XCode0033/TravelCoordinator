export interface Expense{
    expense_id: number
    created_by: number
    paid_by: number
    name: string
    description: string | null
    amount: number
    currency: string
    location: string | null
    priority: 'none' | 'low' | 'medium' | 'high' | 'highest'
    is_estimated: boolean
}

export interface Priority{
    priority: 'none' | 'low' | 'medium' | 'high' | 'highest'
}