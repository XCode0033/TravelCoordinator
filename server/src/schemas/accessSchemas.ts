import * as z from 'zod'
import { displayNameSchema, emailSchema, passwordSchema } from './user.schema.js'

// because the rules are built into the individual schemas themselves, i don't think i need to change anything for the register and login schemas.
export const registerSchema = z.object({
    email: emailSchema,
    password: passwordSchema,
    display_name:displayNameSchema
})


export const loginSchema = z.object({
    email: emailSchema,
    password: passwordSchema
})