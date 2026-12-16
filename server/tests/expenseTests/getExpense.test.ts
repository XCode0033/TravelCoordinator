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
        .get('/api/auth/me/expenses')
        .set('Cookie', `token=${token}`)

        expect(res.status).toBe(200)
        console.log('/api/auth/me/expense: Returns 200 OK')
    })

    it('Returns 401 if lacking token', async() => {
        const res = await request(app)
        .get('/api/auth/me/expenses')
        
        expect(res.status).toBe(401)
        console.log('/api/auth/me/expenses: Returns 404 when without token.')
    })
})