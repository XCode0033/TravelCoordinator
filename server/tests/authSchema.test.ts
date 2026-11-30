import { registerSchema, loginSchema } from "../src/schemas/accessSchemas";



describe('Valid register input', () => {
    it('perfect attempt works', () => {
        const input = {email:'tester@gmail.com', password:'Minecraft123', display_name:'Tester'}
        const result = registerSchema.safeParse(input)
    
        expect(result.success).toBe(true);
        

    })
})


describe('Testing emails: no @, no gmail, correct email', () => {
    it.each([
        ['testergmail.com',  false],
        ['tester@.com', false],
        ['tester@gmail.com', true]
    ])('Email %i, success: %s', (email:string, expected:boolean) => {
       
        const input = {email:email, password:'Minecraft1234', display_name:'Tester'}
        const result = registerSchema.safeParse(input)

        expect(result.success).toBe(expected)
    })
})

describe('Testing passwords. Criteria: <8, >72, empty, normal. All emails perfect', () => {
    it.each([
        ['tester@gmail.com',1 , false],
        ['tester@gmail.com',73 , false],
        ['tester@gmail.com',0 , false],
        ['tester@gmail.com',35 , true],
    ])('email %s with password length %i -> success: %s.', (email:string, length:number, expected:boolean) =>{
        const password = 'a'.repeat(length)
        const input = {email:email, password:password, display_name:'Tester'}
        const result = registerSchema.safeParse(input)

        expect(result.success).toBe(expected)
    })
})