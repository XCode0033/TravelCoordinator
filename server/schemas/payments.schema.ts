import * as z from 'zod'

export const from_user_id_schema = z.int().positive()
export const to_user_id_schema = z.int().positive()
export const party_id_schema = z.int().positive()
export const amount_schema = z.int().gt(0)


export const paymentsValidate = z.object({
    from_user:from_user_id_schema,
    to_user: to_user_id_schema,
    party_id: party_id_schema,
    amount: amount_schema
})