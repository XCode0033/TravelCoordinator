import * as z from 'zod'
import { emailSchema, passwordSchema } from './user.schema'

// because the rules are built into the individual schemas themselves, i don't think i need to change anything for the register and login schemas.
export const registerSchema = z.object({
    email: emailSchema,
    password: passwordSchema
})


export const loginSchema = z.object({
    email: emailSchema,
    password: passwordSchema
})