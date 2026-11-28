
import * as z from 'zod';


export const emailSchema = z.email() 
export const passwordSchema = z.string().trim().min(8, {error: 'Password must be at least 8 characters.'}).max(72, {error:'Password must be at most 72 characters.'}) 
export const displayNameSchema = z.string().trim().min(1).max(100)


// -------
export const userValidate = z.object({
    email: emailSchema,
    password: passwordSchema,
    display_name: displayNameSchema
})

