import app from '../../src/app';
import request from 'supertest'
import { pool } from '../../src/config/db';
import expectCookies from 'supertest/lib/cookies';
import jwt from 'jsonwebtoken'
import {jest, expect, afterAll} from '@jest/globals'
import { create } from 'node:domain';
const JWT_SECRET = process.env.JWT_SECRET!
const token = jwt.sign({user_id: 1}, JWT_SECRET, {expiresIn: '2h'})
const wrongToken = 'abcdefg'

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

describe('Patch test suite', () => {
  let agent: ReturnType<typeof request.agent>
  let createExpense: Awaited<ReturnType<typeof request.agent.prototype.post>>

  beforeAll(async () => {
    agent = request.agent(app)

    const register = await agent
    .post('/api/auth/register')
    .send({email:'expensetester@example.com', display_name:'Joestar12', password: 'Minecraft123'})
    expect([200, 201]).toContain(register.status)
    console.log('User registered successfully')

    const login = await agent
    .post('/api/auth/login')
    .send({email:'expensetester@example.com', password:'Minecraft123'})
    .expect(200)
    console.log('User logged in successfully')

    createExpense = await agent
    .post('/api/me/createPersonalExpense')
    .send({
      description:'expense description sent through test.',
      amount:300,
      location:'Ohio',
      priority:'high',
      paid_by:register.body.user.user_id
    })
    .expect(201)
  })

  afterAll(async () => {
    await pool.query("DELETE FROM users WHERE email LIKE '%@example.com'");
  })

  it('patch expense returns 200 OK', async() => {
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
    console.log('Patched expense returns 200')
  })

  it('patching an expense with improper id returns 404', async() => {
    const wrongIdPatch = await agent
    .patch(`/api/me/patchPersonalExpense/1`)
    .send({
      description:'Newly patched description fro the previously created one.',
      amount:250,
      currency:'USD',
      location:'Canada',
      priority:'highest'
    })
    .expect(404)
    console.log('patching an expense with improper id returns 404')
  })

  it('badRequestPatch returns 400', async() => {
    const badRequestPatch1 = await agent
    .patch(`/api/me/patchPersonalExpense/${createExpense.body.expense.expense_id}`)
    .send({
      description:'Newly patched description fro the previously created one.',
      amount:250,
      currency:'USD',
      location:'Canada',
      priority:'h' // <-- this is the bad format
    })
    .expect(400)
    console.log('badRequestPatch returns 400')
  })

  it('returns 400 for an invalid token', async() => {
    const patchWithoutToken = await request(app)
    .patch(`/api/me/patchPersonalExpense/${createExpense.body.expense.expense_id}`)
    .set('Cookie', `token=${wrongToken}`)
    .send({
      description:'Newly patched description fro the previously created one.',
      amount:250,
      currency:'USD',
      location:'Canada',
      priority:'highest'
    })
    expect(patchWithoutToken.status).toBe(400)
  })
})


describe('Delete suite', () => {
  let agent:ReturnType<typeof request.agent>
  let createExpense: Awaited<ReturnType<typeof request.agent.prototype.post>>

  beforeAll(async() => {
    agent = request.agent(app)
    const register = await agent
    .post('/api/auth/register')
    .send({email:'expensetester@example.com', display_name:'Joestar12', password: 'Minecraft123'})
    expect([200, 201]).toContain(register.status)
    console.log('User registered successfully')

    const login = await agent
    .post('/api/auth/login')
    .send({email:'expensetester@example.com', password:'Minecraft123'})
    .expect(200)
    console.log('User logged in successfully')

    createExpense = await agent
    .post('/api/me/createPersonalExpense')
    .send({
      description:'expense description sent through test.',
      amount:300,
      location:'Ohio',
      priority:'high',
      paid_by:register.body.user.user_id
    })
    .expect(201)
  })
  afterAll(async() => {
    await pool.query("DELETE FROM users WHERE email LIKE '%@example.com'")
  })

  it('Delete returns 200', async() => {
    const deleteExpense = await agent
    .delete(`/api/me/deletePersonalExpense/${createExpense.body.expense.expense_id}`)
    .expect(200)
    console.log('expense deleted returns 200')
  })

  it('Delete returns 404 when using wrong id', async() => {
    const deleteExpense = await agent
    .delete(`/api/me/deletePersonalExpense/1`)
    .expect(404)
    console.log('Delete expense attempt for wrong ID returns 404')
  })

  it('Delete returns error when attempting to delete an already deleted expense', async() => {
    const register = await agent
    .post('/api/auth/register')
    .send({email:'nonduplicatetester@example.com', display_name:'Joestar12', password: 'Minecraft123'})
    expect([200, 201]).toContain(register.status)
    console.log('User registered successfully')

    const login = await agent
    .post('/api/auth/login')
    .send({email:'nonduplicatetester@example.com', password:'Minecraft123'})
    .expect(200)
    console.log('User logged in successfully')

    createExpense = await agent
    .post('/api/me/createPersonalExpense')
    .send({
      description:'expense description sent through test.',
      amount:300,
      location:'Ohio',
      priority:'high',
      paid_by:register.body.user.user_id
    })
    .expect(201)
    const deleteAttempt1 = await agent
    .delete(`/api/me/deletePersonalExpense/${createExpense.body.expense.expense_id}`)
    .expect(200)
    console.log('First delete attempt succeded')
    const deleteAttempt2 = await agent
    .delete(`/api/me/deletePersonalExpense/${createExpense.body.expense.expense_id}`)
    expect(deleteAttempt2.status).not.toBe(200)
    console.log('second delete attempt without revival, failed.')
  })

  it('Delete returns 400 for an invalid token', async() => {
    
    const deleteExpense = await request(app)
    .delete(`/api/me/deletePersonalExpense/${createExpense.body.expense.expense_id}`)
    .set('Cookie', `token=${wrongToken}`)
    .expect(400)
    console.log('Delete attempt with invalid token returns 400')
  })

})


describe('Create suite', () => {
  let agent: ReturnType<typeof request.agent>

  beforeAll(async() => {
    agent = request.agent(app)
  })

  afterAll(async() => {
    await pool.query("DELETE FROM users WHERE email LIKE '%@example.com'");
  })

  it('Multiple creates share the same id', async() => {
    const register = await agent
    .post('/api/auth/register')
    .send({email:'createexpensetester@example.com', display_name:'Joestar12', password: 'Minecraft123'})
    expect([200, 201]).toContain(register.status)
    console.log('User registered successfully')

    const login = await agent
    .post('/api/auth/login')
    .send({email:'createexpensetester@example.com', password:'Minecraft123'})
    .expect(200)
    console.log('User logged in successfully')
    const createExpense = await agent
    .post('/api/me/createPersonalExpense')
    .send({
      description:'expense 1 `',
      amount:100,
      location:'Ohio',
      priority:'high',
      paid_by:register.body.user.user_id
    })
    .expect(201)
    console.log('First expense created.')
    console.log(`Expense created for user: ${register.body.user.user_id}`)

    const createExpense2 = await agent
    .post('/api/me/createPersonalExpense')
    .send({
      description:'expense 2 `',
      amount:200,
      location:'Alabama',
      priority:'medium',
      paid_by:register.body.user.user_id
    })
    .expect(201)
    console.log('Second expense created.')
    console.log(`Expense created for user: ${register.body.user.user_id}`)

    const createExpense3 = await agent
    .post('/api/me/createPersonalExpense')
    .send({
      description:'expense 3`',
      amount:300,
      location:'Nevada',
      priority:'low',
      paid_by:register.body.user.user_id
    })
    .expect(201)
    console.log('Third expense created.')
    console.log(`Expense created for user: ${register.body.user.user_id}`)

    const createExpense4 = await agent
    .post('/api/me/createPersonalExpense')
    .send({
      description:'expense 4`',
      amount:400,
      location:'California',
      priority:'highest',
      paid_by:register.body.user.user_id
    })
    .expect(201)
    console.log('Fourth expense created.')
    console.log(`Expense created for user: ${register.body.user.user_id}`)

    const createExpense5 = await agent
    .post('/api/me/createPersonalExpense')
    .send({
      description:'expense 5`',
      amount:500,
      location:'Idaho',
      priority:'none',
      paid_by:register.body.user.user_id
    })
    .expect(201)
    console.log(`Expense created for user: ${register.body.user.user_id}`)
    console.log('Fifth expense created.')

  })

  it('Create returns 400 when using poor format', async() => {
    const register = await agent
    .post('/api/auth/register')
    .send({email:'createexpensetester2@example.com', display_name:'Joestar12', password: 'Minecraft123'})
    expect([200, 201]).toContain(register.status)
    console.log('User registered successfully')

    const login = await agent
    .post('/api/auth/login')
    .send({email:'createexpensetester2@example.com', password:'Minecraft123'})
    .expect(200)
    console.log('User logged in successfully')

     const createExpense = await agent
     .post('/api/me/createPersonalExpense')
     .send({
      description:'poor expense test',
      amount: 'abx',
      location:1,
      priority:'500',
      paid_by:register.body.user.user_id
     })
     .expect(400)
     console.log('Create returns 400 with bad request.')

  })

  it('Cannot create without token', async() => {
    const register = await request(app)
    .post('/api/auth/register')
    .send({email:'createexpensetester3@example.com', display_name:'Joestar12', password: 'Minecraft123'})
    expect([200, 201]).toContain(register.status)
    console.log('User registered successfully')

    const login = await request(app)
    .post('/api/auth/login')
    .send({email:'createexpensetester3@example.com', password:'Minecraft123'})
    .expect(200)
    console.log('User logged in successfully')

    
    const createExpense = await request(app)
    .post('/api/me/createPersonalExpense')
    .send({
      description:'poor expense test',
      amount: 'abx',
      location:1,
      priority:'500',
      paid_by:register.body.user.user_id
    })
    .expect(401)
    console.log('Cannot create without token.')

  })
})


describe('Find by id suite', () => {
  let agent: ReturnType<typeof request.agent>
  let createExpense: Awaited<ReturnType<typeof request.agent.prototype.post>>

  beforeAll(async() => {
    agent = request.agent(app)

    const register = await agent
    .post('/api/auth/register')
    .send({email:'expensetester@example.com', display_name:'Joestar12', password: 'Minecraft123'})
    expect([200, 201]).toContain(register.status)
    console.log('User registered successfully')

    const login = await agent
    .post('/api/auth/login')
    .send({email:'expensetester@example.com', password:'Minecraft123'})
    .expect(200)
    console.log('User logged in successfully')

    createExpense = await agent
    .post('/api/me/createPersonalExpense')
    .send({
      description:'expense description sent through test.',
      amount:300,
      location:'Ohio',
      priority:'high',
      paid_by:register.body.user.user_id
    })
    .expect(201)
  }) 

  afterAll(async() => {
    await pool.query("DELETE FROM users WHERE email LIKE '%@example.com'")
  })

  it('Find by id returns 200 OK', async() => {
    const find = await agent
    .get(`/api/me/findPersonalExpenseById/${createExpense.body.expense.expense_id}`)
    .expect(200)
    console.log('Find by id returns 200 upon success.')
  })

  it('Find by id returns 404 when id is not found', async() => {
    const find = await agent
    .get(`/api/me/findPersonalExpenseById/1736`)
    .expect(404)
    console.log('Find by id returns 404 when id is not found.')
  })

  it('Find by id returns 401 when without token', async() => {
    const find = await request(app)
    .get(`/api/me/findPersonalExpenseById/${createExpense.body.expense.expense_id}`)
    .expect(401)
    console.log("Find by id returns 401 when without a token.")
  })
})


