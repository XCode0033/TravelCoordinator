import app from '../src/app';
import request from 'supertest'
import {pool} from '../src/config/db';
import { googleCallback, login } from '../src/controllers/authControllers';
import expectCookies from 'supertest/lib/cookies';
import jwt from 'jsonwebtoken'
import {jest, expect} from '@jest/globals'
const cookieConfirm = request.cookies
import { registerSchema } from '../src/schemas/accessSchemas';

afterEach(async () => {
  await pool.query("DELETE FROM users WHERE email = ANY($1)", [[
    'tester2@example.com',
    'logintester@example.com',
    'unloggedUser@example.com',
    'metester@example.com',
  ]]);
});

afterAll(async () => {
  await pool.end();
});


describe("Testing /api/auth/register. POST", () => {
    it('/register is reachable and returns 201 created', async() => {
        const res = await request(app)
        .post('/api/auth/register')
        .send({email:'tester2@example.com', password:'Minecraft123', display_name: 'Joestar12'})

        console.log(res.body)
        expect(res.status).toBe(201)
        console.log('Register test case: 201, /api/auth/register is reachble')
    })
})

describe('Register failure test cases', () => {
    it.each([
        // bad email
        ['tester@.com', 8, false, 'joestar12'], 
        // <8 password
        ['authtester@example.com', 5, false, 'joestar12'],
        // >72 password
        ['authtester@example.com', 73, false, 'joestar12'],
        // proper everything
        ['authtester@example.com', 9, true, 'joestar12']
    ])('Returns 401 bad body ZOD: email: %s password: %i returns %p', (email: string, length: number, expected: boolean, display_name:string) => {
        const password = 'a'.repeat(length);
        const input = { email, password, display_name };
        const result = registerSchema.safeParse(input);
        
        expect(result.success).toBe(expected);
    }),


   it('Returns 409 duplicate email', async() => {
        const user1 = await request(app)
        .post('/api/auth/register')
        .send({email:'tester2@example.com', password:'Minecraft123', display_name: 'Joestar12'})

        console.log(user1.body)
        expect(user1.status).toBe(201)
        console.log('User 1 created successfully!')
        
       
        const user2 = await request(app)
        .post('/api/auth/register')
        .send({email:'tester2@example.com', password:'Minecraft123', display_name: 'Joestar12'})

        console.log(user2.body)
        expect(user2.status).toBe(409)
        expect(user2.body.error).toBe('Email already exists')
        console.log('User 2 could not be created due to duplication. ZOD 409')
    })
})



describe('Login success cases', () => {
    const agent = request.agent(app)
    it('returns 200 when attempting to access /api/auth/login', async() => {
        const register = await request.agent(app)
        .post('/api/auth/register')
        .send({email:'logintester@example.com', password:'Minecraft123', display_name: 'Joestar12'})

        console.log(register.body)
        expect(register.status).toBe(201)
        const cookies = register.headers['set-cookie']
        expect(cookies).not.toBe(true)

        const loginAttempt = await request(app)
        .post('/api/auth/login')
        .send({email:'logintester@example.com', password:'Minecraft123', display_name: 'Joestar12'})
        .expect(200)
        .expect(cookieConfirm.set({name:'token', options: ['httponly']}))
        console.log('cookie: ', loginAttempt.headers['set-cookie'])
        console.log('Login success case: 200,  login page accessible.')
    })
})

describe('Login failure cases', () => {
    it('Returns 400 for bad requests', async() => {
        const register = await request.agent(app)
        .post('/api/auth/register')
        .send({email:'logintester@example.com', password:'Minecraft123', display_name: 'Joestar12'})

        console.log(register.body)
        expect(register.status).toBe(201)
        const cookies = register.headers['set-cookie']
        expect(cookies).not.toBe(true)

        const loginAttempt = await request.agent(app)
        .post('/api/auth/login')
        .send({email:'logintester@.com', password:'Minecraft123', display_name: 'Joestar12'})
        .expect(400)
        .expect(cookieConfirm.not('set', {name: 'token'}))
        
        expect(loginAttempt.body.error[0].message).toBe('Invalid email address')
        console.log('Login failure case: 400, bad request')
    })

    it('Returns 401 unauthorized for improper data', async() => {
        const register = await request.agent(app)
        .post('/api/auth/register')
        .send({email:'logintester@example.com', password:'Minecraft123', display_name: 'Joestar12'})

        console.log(register.body)
        expect(register.status).toBe(201)
        const cookies = register.headers['set-cookie']
        expect(cookies).not.toBe(true)

        const loginAttempt = await request.agent(app)
        .post('/api/auth/login')
        .send({email:'unloggedUser@example.com', password:'Minecraft123', display_name: 'Joestar12'})
        .expect(401)
        .expect(cookieConfirm.not('set', {name: 'token'}))

        expect(loginAttempt.body.error).toBe('invalid email or password')
        console.log('Login failure case: 401, User unauthorized')
    })

    it('Login rejects when missing a body, 400 or 422', async() => {
        const register = await request.agent(app)
        .post('/api/auth/register')
        .send({email:'logintester@example.com', password:'Minecraft123', display_name: 'Joestar12'})

        console.log(register.body)
        expect(register.status).toBe(201)
        const cookies = register.headers['set-cookie']
        expect(cookies).not.toBe(true)

        const loginAttempt = await request.agent(app)
        .post('/api/auth/login')
        .send({email:'', password:'', display_name: ''})
        .expect([400, 422])
    })


    it('Login rejects when it has the wrong content type, 400', async() => {
        const register = await request.agent(app)
        .post('/api/auth/register')
        .send({email:'logintester@example.com', password:'Minecraft1234', display_name: 'Joestar12'})

        console.log(register.body)
        expect(register.status).toBe(201)
        const cookies = register.headers['set-cookie']
        expect(cookies).not.toBe(true)
        
        const loginAttempt = await request.agent(app)
        .post('/api/auth/login')
        .set('Content-Type', 'text/plain')
        .send(JSON.stringify({email:'logintester@example.com', password:'Minecraft1234', display_name: 'Joestar12'}))
        expect(loginAttempt.status).toBe(400)
        console.log('Login rejects wrong content type')
    })
})

describe('Logout Success cases', () => {
    it('Returns 200 OK ', async() => {
        const register = await request.agent(app)
        .post('/api/auth/register')
        .send({email:'logintester@example.com', password:'Minecraft123', display_name: 'Joestar12'})

        console.log(register.body)
        expect(register.status).toBe(201)
        const cookies = register.headers['set-cookie']
        expect(cookies).not.toBe(true)

        const loginAttempt = await request.agent(app)
        .post('/api/auth/login')
        .send({email:'logintester@example.com', password:'Minecraft123', display_name: 'Joestar12'})
        .expect(200)

        const logout = await request.agent(app)
        .post('/api/auth/logout')
        .expect(200)
        const logoutCookies = logout.headers['set-cookie']
        expect(logoutCookies[0]).toMatch(/^token=;/);

        console.log('logout success case: 200. user logged out successfully.')
    })
})


describe('/me test cases', () => {
    const secret = process.env.JWT_SECRET as string;
    it('/auth/me is not reachible without auth', async() => {
        const res = await request(app)
        .get('/api/auth/me')
    
        expect(res.status).not.toBe(400)
        
        console.log(res.body)
        console.log('/me is not reachable without auth, 400')
    });

    it('/auth/me gets through verifyAuth with proper credentials.', async() => {
        const agent = request.agent(app)
        const register = await agent
        .post('/api/auth/register')
        .send({email:'logintester@example.com', password:'Minecraft123', display_name: 'Joestar12'})

        expect(register.status).toBe(201)
        const cookies = register.headers['set-cookie']
        expect(cookies).not.toBe(true)

        const loginAttempt = await agent
        .post('/api/auth/login')
        .send({email:'logintester@example.com', password:'Minecraft123', display_name: 'Joestar12'})
        .expect(200)


        const me = await agent
        .get('/api/auth/me')
        expect(me.status).toBe(200)
        console.log(me.body)
        console.log('/me is reachible with proper credentials. 200')
     

        
    })

    it('/me will not allow access due to invalid token, !200', async() => {
        const agent = request.agent(app)
        const register = await agent
        .post('/api/auth/register')
        .send({email:'logintester@example.com', password:'Minecraft123', display_name: 'Joestar12'})
        expect(register.headers['set-cookie']).toBeUndefined()
        expect(register.status).toBe(201)
     


       const malformedToken = 'TTYLXOX'
        const loginAttempt = await agent
        .post('/api/auth/login')
        .send({email:'logintester@example.com', password:'Minecraft123', display_name: 'Joestar12'})
        .expect(200)
      
        const me = await request(app)
        .get('/api/auth/me')
        .set('Cookie', `token=${malformedToken}`)
        .expect(400)

        console.log('/me will reject malformed tokens, 400')

    })


    it('/me will reject an expired token', async() => {
        const expiredToken = jwt.sign(
            {userId: 1},
            secret,
            {expiresIn: '-1s'}
        )

        const agent = request.agent(app)
        const register = await agent
        .post('/api/auth/register')
        .send({email:'logintester@example.com', password:'Minecraft123', display_name: 'Joestar12'})
        expect(register.headers['set-cookie']).toBeUndefined()
        expect(register.status).toBe(201)

        await request(app)
        .get('/api/auth/me')
        .set('Cookie', `token=${expiredToken}`)
        .expect(400)
        console.log('/me will reject expired tokens, 400')

    })


    it('/me rejects tokens with the wrong secret', async() => {
        const wrongSecretToken = jwt.sign(
            {userId: 1},
            'the-wrong-secret',
            {expiresIn: '1h'}
        )
        const agent = request.agent(app)
        const register = await agent
        .post('/api/auth/register')
        .send({email:'logintester@example.com', password:'Minecraft123', display_name: 'Joestar12'})
        expect(register.headers['set-cookie']).toBeUndefined()
        expect(register.status).toBe(201)

        await request(app)
        .get('/api/auth/me')
        .set('Cookie', `token=${wrongSecretToken}`)
        .expect(400)

        console.log('/me will reject a token with the wrong secret.')
    })


    it('/me will confirm decoded user_id matches the user who logged in', async() => {
        const agent1 = request.agent(app)
        const register1 = await agent1
        .post('/api/auth/register')
        .send({email:'logintester@example.com', password:'Minecraft123', display_name: 'Joestar12'})
        expect(register1.status).toBe(201)

        await agent1
        .post('/api/auth/login')
        .send({email:'logintester@example.com', password:'Minecraft123'})
        .expect(200)

        const agent2 = request.agent(app)
        const register2 = await agent2
        .post('/api/auth/register')
        .send({email:'metester@example.com', password:'Minecraft123', display_name: 'Joestar12'})
        expect(register2.status).toBe(201)

        await agent2
        .post('/api/auth/login')
        .send({email:'metester@example.com', password:'Minecraft123'})
        .expect(200)

        const me1 = await agent1
        .get('/api/auth/me')
        .expect(200)

        const me2 = await agent2
        .get('/api/auth/me')
        .expect(200)

        expect(me1.body.user.user_id).toBe(register1.body.user.user_id)
        expect(me1.body.user.user_id).not.toBe(register2.body.user.user_id)

        expect(me2.body.user.user_id).toBe(register2.body.user.user_id)
        expect(me2.body.user.user_id).not.toBe(register1.body.user.user_id)
    })

})




describe('Google Oauth success cases', () => {
    it('/api/auth/google returns 200 OK', async() => {
        const reachGoogle = request(app)
        .get('/api/auth/google')
        .expect(200)
        console.log('/api/auth/google is reachable, returns 200 OK')
        
    }),

    it('google callback', async() => {
        const req = {user: {user_id:1,}} as any
        const res = {
            cookie: jest.fn(),
            redirect: jest.fn(),
        } as any
        await googleCallback(req, res, jest.fn())

        expect(res.cookie).toHaveBeenCalledWith(
            'token',
            expect.any(String),
            expect.objectContaining({httpOnly: true})
        )

        expect(res.redirect).toHaveBeenCalledWith(`${process.env.FRONTEND_URL}/home`)
    })
})

