import app from '../src/app';
import request from 'supertest'
import {pool} from '../src/config/db';


afterEach(async () => {
  await pool.query("DELETE FROM users WHERE email LIKE '%@example.com'");
});

afterAll(async () => {
  await pool.end();
});


describe.skip("Testing /api/auth/register. POST", () => {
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