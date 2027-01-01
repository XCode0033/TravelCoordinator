import * as z from 'zod'


export const expense_description_schema = z.string().trim().optional()
export const expense_amount_schema = z.int().gt(0)
export const expense_currency_schema = z.string().trim().min(3, {error:'Currency code must be min 3 letters max 3 letters'}).max(3, {error:'Currency code must be min 3 letters max 3 letters'}).default('USD')
export const expense_location_schema = z.string().trim().max(300, {error:'Location must be max 300 characters'}).optional()
export const expense_is_estimated_schema = z.boolean().default(false)
export const expense_paid_by_schema = z.int().positive()
export const expense_party_id_schema = z.int().positive()
export const expense_priority_schema = z.enum(['none','low', 'medium', 'high', 'highest'], {error: () => ({message:'Priority must be none, low, medium, high, or highest'})}).default('none')
export const expense_name_schema = z.string().trim().max(50, {error:'Name must be max 50 characters'}).default('unnamed')

export const createPersonalExpenseValidate = z.object({
    name: expense_name_schema,
    description: expense_description_schema,
    amount: expense_amount_schema,
    currency: expense_currency_schema,
    is_estimated: expense_is_estimated_schema,
    paid_by: expense_paid_by_schema,
    location: expense_location_schema,
    priority: expense_priority_schema,
})

export const patchPersonalExpenseValidate = createPersonalExpenseValidate.partial().extend({
    priority: expense_priority_schema.removeDefault().optional(),
    name: expense_name_schema.removeDefault().optional(),
})

// Party expenses support four ways of splitting the bill. The payer always
// counts as one of the people splitting it and if they're meant to be exempt,
// that's handled by sending an `exact` split with a $0 entry for them, not by
// leaving them out of `equal`'s participant_ids.

const party_shared_fields = {
    description: expense_description_schema,
    amount: expense_amount_schema,
    currency: expense_currency_schema,
    is_estimated: expense_is_estimated_schema,
    paid_by: expense_paid_by_schema,
    party_id: expense_party_id_schema,
    location: expense_location_schema,
    priority: expense_priority_schema,
}

const equal_split_validate = z.object({
    ...party_shared_fields,
    split_type: z.literal('equal'),
    participant_ids: z.array(z.int().positive()).min(1),
}).refine(
    (data) => data.participant_ids.includes(data.paid_by),
    { error: 'paid_by must be included in participant_ids', path: ['participant_ids'] }
)

const exact_split_schema = z.object({
    user_id: z.int().positive(),
    amount_owed: z.int().nonnegative(), // 0 allowed, ex: an exempt payer
})

const exact_split_validate = z.object({
    ...party_shared_fields,
    split_type: z.literal('exact'),
    splits: z.array(exact_split_schema).min(1),
}).refine(
    (data) => data.splits.reduce((sum, s) => sum + s.amount_owed, 0) === data.amount,
    { error: 'Split amounts must add up to the total expense amount', path: ['splits'] }
).refine(
    (data) => data.splits.some((s) => s.user_id === data.paid_by),
    { error: 'paid_by must have a split entry', path: ['splits'] }
)

const percent_split_schema = z.object({
    user_id: z.int().positive(),
    percent: z.int().nonnegative().max(10000), // basis points: 10000 = 100.00%, 0 allowed ex: an exempt payer
})

const percent_split_validate = z.object({
    ...party_shared_fields,
    split_type: z.literal('percent'),
    splits: z.array(percent_split_schema).min(1),
}).refine(
    (data) => data.splits.reduce((sum, s) => sum + s.percent, 0) === 10000,
    { error: 'Percentages must add up to 100%', path: ['splits'] }
).refine(
    (data) => data.splits.some((s) => s.user_id === data.paid_by),
    { error: 'paid_by must have a split entry', path: ['splits'] }
)

const share_split_schema = z.object({
    user_id: z.int().positive(),
    shares: z.int().positive(),
})

const share_split_validate = z.object({
    ...party_shared_fields,
    split_type: z.literal('shares'),
    splits: z.array(share_split_schema).min(1),
}).refine(
    (data) => data.splits.some((s) => s.user_id === data.paid_by),
    { error: 'paid_by must have a split entry', path: ['splits'] }
)

export const createPartyExpenseValidate = z.discriminatedUnion('split_type', [
    equal_split_validate,
    exact_split_validate,
    percent_split_validate,
    share_split_validate,
])
