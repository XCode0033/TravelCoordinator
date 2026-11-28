import * as z from 'zod'


export const expense_description_schema = z.string().trim().optional()
export const expense_amount_schema = z.int().gt(0) 
export const expense_currency_schema = z.string().trim().min(3, {error:'Currency code must be min 3 letters max 3 letters'}).max(3, {error:'Currency code must be min 3 letters max 3 letters'}).default('USD')
export const expense_location_schema = z.string().trim().max(300, {error:'Location must be max 300 characters'}).optional()
export const expense_is_estimated_schema = z.boolean().default(false)
export const expense_paid_by_schema = z.int().positive()
export const expense_party_id_schema = z.int().positive()

const expense_split_schema = z.object({
    user_id: z.int().positive(),
    amount_owed: z.int().gt(0)
})

export const createPersonalExpenseValidate = z.object({
    description: expense_description_schema,
    amount: expense_amount_schema,
    currency: expense_currency_schema,
    is_estimated: expense_is_estimated_schema,
    paid_by: expense_paid_by_schema,
    location: expense_location_schema,
})

export const createPartyExpenseValidate = z.object({
    description: expense_description_schema,
    amount: expense_amount_schema,
    currency: expense_currency_schema,
    is_estimated: expense_is_estimated_schema,
    paid_by: expense_paid_by_schema,
    party_id: expense_party_id_schema,
    location: expense_location_schema,
    splits: z.array(expense_split_schema).min(1),
})
