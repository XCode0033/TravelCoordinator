import app from '../../src/app';
import request from 'supertest'
import { pool } from '../../src/config/db';
import expectCookies from 'supertest/lib/cookies';
import jwt from 'jsonwebtoken'
import {jest, expect} from '@jest/globals'
const JWT_SECRET = process.env.JWT_SECRET!
const token = jwt.sign({user_id: 1}, JWT_SECRET, {expiresIn: '2h'})

afterEach(async () => {
  await pool.query("DELETE FROM users WHERE email LIKE '%@example.com'");
});

afterAll(async () => {
  await pool.end();
});



describe('Get expense test suit', () => {
    it('Returns 200 apon being reached', async() => {
        const res = await request(app)
        .get('/api/me/expenses')
        .set('Cookie', `token=${token}`)

        expect(res.status).toBe(200)
        console.log('/api/me/expense: Returns 200 OK')
    })

    it('Returns 401 if lacking token', async() => {
        const res = await request(app)
        .get('/api/me/expenses')
        
        expect(res.status).toBe(401)
        console.log('/api/me/expenses: Returns 404 when without token.')
    })
})


it('patch expense returns 200 OK', async() => {
  const agent = request.agent(app)

  const register = await agent
  .post('/api/auth/register')
  .send({email:'tester@example.com', display_name:'Joestar12', password: 'Minecraft123'})
  expect([200, 201]).toContain(register.status)
  console.log('User registered successfully')
  const login = await agent
  .post('/api/auth/login')
  .send({email:'tester@example.com', password:'Minecraft123'})
  .expect(200)
  console.log('User logged in successfully')
  const createExpense = await agent
  .post('/api/me/createPersonalExpense')
  .send({
    description:'expense description sent through test.',
    amount:300,
    location:'Ohio',
    priority:'high',
    paid_by:register.body.user.user_id
  })
  .expect(201)
  console.log('User created expense successfully')

  const patchExpense = await agent
  .patch(`/api/me/patchPersonalExpense/${createExpense.body.expense.expense_id}`)
  .send({
    description:'Newly patched description fro the previously created one.',
    amount:250,
    currency:'USD',
    location:'Canada',
    priority:'highest'
  })
  .expect(200)
  console.log('User patched expense successfuly.')

})