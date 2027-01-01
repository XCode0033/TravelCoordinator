import * as z from 'zod'

// just for party name
export const partyNameSchema = z.string().trim().min(3, {error:'Party name must be at least 3 characters.'}).max(50, {error: 'Party name must be at max 50 characters'})

// just for party member roles
export const partyRoleSchema = z.enum(['planner', 'payer', 'member'], {error: 'Role must be planner, payer, or member'}) // 'owner' is only set by createParty and transferOwnership

export const partyCodeSchema = z.string({error:'Party code is required.'}).trim().length(5, {error:'Party code must be 5 characters.'})

export const createPartyValidate= z.object({
    party_name: partyNameSchema
})

export const assignRoleValidate = z.object({
    role: partyRoleSchema
})

export const joinPartyValidate = z.object({
    party_code: partyCodeSchema
})
