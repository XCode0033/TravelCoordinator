import app from '../src/app';
import request from 'supertest'
import {pool} from '../src/config/db';
import { login } from '../src/controllers/authControllers';
import cookieParser from 'cookie-parser'
const cookieConfirm = request.cookies

afterEach(async () => {
  await pool.query("DELETE FROM users WHERE email LIKE '%@example.com'");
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
        
    })
})


describe('"Rough test on if login actually does anything', () => {
    it('login succeeds and returns 200', async() => {
        const res = await request(app)
        .post('/api/auth/register')
        .send({email:'logintester@example.com', password:'Minecraft123', display_name: 'Joestar12'})

        console.log(res.body)
        expect(res.status).toBe(201)

        // ----
        const login_attempt = await request(app)
        .post('/api/auth/login')
        .send({email:'logintester@example.com', password:'Minecraft123', display_name: 'Joestar12'})

        console.log(login_attempt.body)
        expect(login_attempt.status).toBe(200)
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
     

       
    })



   
})