import app from '../../src/app';
import request from 'supertest'
import { pool } from '../../src/config/db';
import expectCookies from 'supertest/lib/cookies';
import jwt from 'jsonwebtoken'
import {jest, expect, afterAll} from '@jest/globals'
import { create } from 'node:domain';
import { after } from 'node:test';
const JWT_SECRET = process.env.JWT_SECRET!
const token = jwt.sign({user_id: 1}, JWT_SECRET, {expiresIn: '2h'})
const wrongToken = 'abcdefg'

afterAll(async () => {
  await pool.end();
});



describe('Get expense test suit', () => {
  afterAll(async() => {
    await pool.query("DELETE FROM users WHERE email = ANY($1)", [[
      'getexpensetester1@example.com',
      'getexpensetester2@example.com',
    ]])
  })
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

    it('only returns specific users expenses', async() => {
       const agent1 = request.agent(app)
       const agent2 = request.agent(app)
      const register1 = await agent1
    .post('/api/auth/register')
    .send({email:'getexpensetester1@example.com', display_name:'Joestar12', password: 'Minecraft123'})
    expect([200, 201]).toContain(register1.status)
    console.log('User registered successfully')

    const login1 = await agent1
    .post('/api/auth/login')
    .send({email:'getexpensetester1@example.com', password:'Minecraft123'})
    .expect(200)
    console.log('User logged in successfully')

    const createExpense1 = await agent1
    .post('/api/me/createPersonalExpense')
    .send({
      description:'expense1.',
      amount:300,
      location:'Ohio',
      priority:'high',
      paid_by:register1.body.user.user_id
    })
    .expect(201)


      const register2 = await agent2
    .post('/api/auth/register')
    .send({email:'getexpensetester2@example.com', display_name:'Joestar12', password: 'Minecraft123'})
    expect([200, 201]).toContain(register2.status)
    console.log('User registered successfully')

    const login2 = await agent2
    .post('/api/auth/login')
    .send({email:'getexpensetester2@example.com', password:'Minecraft123'})
    .expect(200)
    console.log('User logged in successfully')

    const createExpense2 = await agent2
    .post('/api/me/createPersonalExpense')
    .send({
      description:'expense2.',
      amount:300,
      location:'Ohio',
      priority:'high',
      paid_by:register2.body.user.user_id
    })
    .expect(201)
    const getExpense = await agent1
    .get('/api/me/expenses')
    .expect(200)

    const ownerIds = getExpense.body.expenses.map((e: any) => e.created_by)

    expect(ownerIds).toContain(register1.body.user.user_id)
    expect(ownerIds).not.toContain(register2.body.user.user_id)
    console.log('getExpenses only returned the logged-in user\'s own expenses')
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
    await pool.query("DELETE FROM users WHERE email = $1", ['expensetester@example.com']);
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

  it('patch with a partial body preserves the untouched fields', async() => {
    const freshExpense = await agent
    .post('/api/me/createPersonalExpense')
    .send({
      name:'Original name',
      description:'original description',
      amount:500,
      location:'Texas',
      priority:'low',
      paid_by:createExpense.body.expense.paid_by
    })
    .expect(201)

    const partialPatch = await agent
    .patch(`/api/me/patchPersonalExpense/${freshExpense.body.expense.expense_id}`)
    .send({
      amount:999
    })
    .expect(200)

    expect(partialPatch.body.updated_expense.amount).toBe(999)
    expect(partialPatch.body.updated_expense.description).toBe('original description')
    expect(partialPatch.body.updated_expense.location).toBe('Texas')
    expect(partialPatch.body.updated_expense.priority).toBe('low')
    expect(partialPatch.body.updated_expense.name).toBe('Original name')
    console.log('Partial patch preserved untouched fields')
  })

  it('patch can update the name', async() => {
    const freshExpense = await agent
    .post('/api/me/createPersonalExpense')
    .send({
      name:'Before patch',
      description:'another expense',
      amount:200,
      location:'Florida',
      priority:'none',
      paid_by:createExpense.body.expense.paid_by
    })
    .expect(201)

    const namePatch = await agent
    .patch(`/api/me/patchPersonalExpense/${freshExpense.body.expense.expense_id}`)
    .send({
      name:'After patch'
    })
    .expect(200)

    expect(namePatch.body.updated_expense.name).toBe('After patch')
    console.log('Patch updated the name')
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
    await pool.query("DELETE FROM users WHERE email = ANY($1)", [[
      'expensetester@example.com',
      'agent1@example.com',
      'mainagent@example.com',
      'nonduplicatetester@example.com',
    ]])
  })

  it('Delete returns 200', async() => {
    const deleteExpense = await agent
    .delete(`/api/me/deletePersonalExpense/${createExpense.body.expense.expense_id}`)
    .expect(200)
    console.log('expense deleted returns 200')
  })

  it('Delete cannot delete a real id not belonging to to the user', async() => {
    const agent1 = request.agent(app)
    const mainAgent = request.agent(app)

    const registerAgent1 = await agent1
    .post('/api/auth/register')
    .send({email:'agent1@example.com', display_name:'agent1', password:'Minecraft123'})
    expect([200, 201]).toContain(registerAgent1.status)

    const loginAgent1 = await agent1
    .post('/api/auth/login')
    .send({email:'agent1@example.com', password:'Minecraft123'})
    .expect(200)

    const agent1Expense = await agent1
    .post('/api/me/createPersonalExpense')
    .send({
      description:'Description for agent 1 expense to be deleted',
      amount:100,
      location:'Ohio',
      priority:'high',
      paid_by:registerAgent1.body.user.user_id

    })
    .expect(201)
    console.log('Agent 1 fully set up for delete.')
    
    
    const registerMainAgent = await mainAgent
    .post('/api/auth/register')
    .send({email:'mainagent@example.com', display_name:'MainAgent', password:'Minecraft123'})
    expect([200, 201]).toContain(registerMainAgent.status)

    const loginMainAgent = await mainAgent
    .post('/api/auth/login')
    .send({email:'mainagent@example.com', password:'Minecraft123'})
    .expect(200)

    const mainAgentExpense = await mainAgent
    .post('/api/me/createPersonalExpense')
    .send({
      description:'Description for main agent expense to be deleted',
      amount:100,
      location:'there',
      priority:'highest',
      paid_by:registerMainAgent.body.user.user_id

    })
    .expect(201)
    console.log('Main agent fully set up for delete.')

    // deleting agent 1's expense from main agent
   const deleteAgent1Expense = await mainAgent
   .delete(`/api/me/deletePersonalExpense/${agent1Expense.body.expense.expense_id}`)
   .expect(404)
   console.log('Cannot delete a real expense not belonging to the current user.')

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
    await pool.query("DELETE FROM users WHERE email = ANY($1)", [[
      'createexpensetester@example.com',
      'createexpensetesterdefault@example.com',
      'createexpensetesternoname@example.com',
      'createexpensetester2@example.com',
      'createexpensetester3@example.com',
    ]]);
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

  it('Create without priority falls back to the default of none', async() => {
    const register = await agent
    .post('/api/auth/register')
    .send({email:'createexpensetesterdefault@example.com', display_name:'Joestar12', password: 'Minecraft123'})
    expect([200, 201]).toContain(register.status)
    console.log('User registered successfully')

    const login = await agent
    .post('/api/auth/login')
    .send({email:'createexpensetesterdefault@example.com', password:'Minecraft123'})
    .expect(200)
    console.log('User logged in successfully')

    const createExpense = await agent
    .post('/api/me/createPersonalExpense')
    .send({
      description:'expense with no priority given',
      amount:100,
      location:'Ohio',
      paid_by:register.body.user.user_id
    })
    .expect(201)

    expect(createExpense.body.expense.priority).toBe('none')
    console.log('Expense created without priority defaulted to none')
  })

  it('Create without name falls back to the default of unnamed', async() => {
    const register = await agent
    .post('/api/auth/register')
    .send({email:'createexpensetesternoname@example.com', display_name:'Joestar12', password: 'Minecraft123'})
    expect([200, 201]).toContain(register.status)
    console.log('User registered successfully')

    const login = await agent
    .post('/api/auth/login')
    .send({email:'createexpensetesternoname@example.com', password:'Minecraft123'})
    .expect(200)
    console.log('User logged in successfully')

    const createExpense = await agent
    .post('/api/me/createPersonalExpense')
    .send({
      description:'expense with no name given',
      amount:100,
      location:'Ohio',
      paid_by:register.body.user.user_id
    })
    .expect(201)

    expect(createExpense.body.expense.name).toBe('unnamed')
    console.log('Expense created without a name defaulted to unnamed')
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
    await pool.query("DELETE FROM users WHERE email = ANY($1)", [[
      'expensetester@example.com',
      'testuser1@example.com',
      'testuser2@example.com',
      'mainuser@example.com',
    ]])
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

  it('Find by Id returns 404 when a real id exists but belongs to another user', async() => {
    const agent1 = request.agent(app)
    const agent2 = request.agent(app)
    const agentMain = request.agent(app)
    const register1 = await agent1
    .post('/api/auth/register')
    .send({email:'testuser1@example.com', display_name:'testUser1', password: 'Minecraft123'})
    expect([200, 201]).toContain(register1.status)


    const login1 = await agent1
    .post('/api/auth/login')
    .send({email:'testuser1@example.com', password:'Minecraft123'})
    .expect(200)


    const createdExpense1 = await agent1
    .post('/api/me/createPersonalExpense')
    .send({
      description:"This is the description for testuser1's expense.",
      amount:100,
      location:'Ohio',
      priority:'none',
      paid_by:register1.body.user.user_id
    })
    .expect(201)
    console.log(`testuser1's expense id: ${createdExpense1.body.expense.expense_id}`)


    const register2 = await agent2
    .post('/api/auth/register')
    .send({email:'testuser2@example.com', display_name:'testUser2', password: 'Minecraft123'})
    expect([200, 201]).toContain(register2.status)


    const login2 = await agent2
    .post('/api/auth/login')
    .send({email:'testuser2@example.com', password:'Minecraft123'})
    .expect(200)


    const createdExpense2 = await agent2
    .post('/api/me/createPersonalExpense')
    .send({
      description:"This is the description for testuser2's expense.",
      amount:200,
      location:'Nevada',
      priority:'low',
      paid_by:register2.body.user.user_id
    })
    .expect(201)
    console.log(`testuser2's expense id: ${createdExpense2.body.expense.expense_id}`)


    const mainUserRegister = await agentMain
    .post('/api/auth/register')
    .send({email:'mainuser@example.com', display_name:'mainUser', password: 'Minecraft123'})
    expect([200, 201]).toContain(mainUserRegister.status)


    const mainUserLogin = await agentMain
    .post('/api/auth/login')
    .send({email:'mainuser@example.com', password:'Minecraft123'})
    .expect(200)


    const mainUserExpense = await agentMain
    .post('/api/me/createPersonalExpense')
    .send({
      description:"This is the description for mainUser's expense.",
      amount:1000,
      location:'Canada',
      priority:'highest',
      paid_by:mainUserRegister.body.user.user_id
    })
    .expect(201)
    console.log(`mainUsers's expense id: ${mainUserExpense.body.expense.expense_id}`)


    //Verifying search comes from main user
    const findMainUserExpense = await agentMain
    .get(`/api/me/findPersonalExpenseById/${mainUserExpense.body.expense.expense_id}`)
    .expect(200)
    console.log(
      `Main users expenses Main:${mainUserExpense.body.expense.expense_id}`
    )
    
    const findOtherUsersExpense = await agentMain
    .get(`/api/me/findPersonalExpenseById/${createdExpense1.body.expense.expense_id}`)
    .expect(404)
    console.log('Find by id cannot find ids that are not made by the user.')
  })
})


