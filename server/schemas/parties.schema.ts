import * as z from 'zod'

// just for party name
export const partyNameSchema = z.string().trim().min(3, {error:'Party name must be at least 3 characters.'}).max(50, {error: 'Party name must be at max 50 characters'})

// just for party member roles
export const partyRoleSchema = z.string().trim().min(3, {error:"Party member role must be at least 3 characters"}).max(50, {error: 'party member role must be at max 50 characters'})

export const createPartyValidate= z.object({
    party_name: partyNameSchema
})

export const assignRoleValidate = z.object({
    role: partyRoleSchema
})