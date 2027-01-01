import { jest } from '@jest/globals';
import app from '../src/app';
import request from 'supertest';
import { pool } from '../src/config/db';
import { findOrCreateGoogleUser } from '../src/config/passport';

afterEach(async () => {
  await pool.query("DELETE FROM users WHERE email = ANY($1)", [[
    'newgoogleuser@example.com',
    'existinguser@example.com',
  ]]);
});

afterAll(async () => {
  await pool.end();
});

describe('GET /api/auth/google', () => {
  it('redirects to Google for consent', async () => {
    const res = await request(app).get('/api/auth/google');
    expect(res.status).toBe(302);
    expect(res.headers.location).toContain('accounts.google.com');
  });
});

describe('findOrCreateGoogleUser', () => {
  it('creates a new user when no row exists for that email', async () => {
    const fakeProfile = {
      emails: [{ value: 'newgoogleuser@example.com', verified: true }],
      displayName: 'New Googler',
    } as any;

    const done = jest.fn();

    await findOrCreateGoogleUser('fakeAccessToken', 'fakeRefreshToken', fakeProfile, done);

    expect(done).toHaveBeenCalledWith(null, expect.objectContaining({
      email: 'newgoogleuser@example.com',
      display_name: 'New Googler',
    }));

    const row = await pool.query('SELECT password_hash FROM users WHERE email = $1', ['newgoogleuser@example.com']);
    expect(row.rows[0].password_hash).toBeNull();
  });

  it('returns the existing user when a row already exists for that email', async () => {
    const existing = await pool.query(
      `INSERT INTO users (email, password_hash, display_name)
      VALUES ($1, $2, $3)
      RETURNING user_id, email, display_name`,
      ['existinguser@example.com', 'somehash', 'Existing Person']
    );

    const fakeProfile = {
      emails: [{ value: 'existinguser@example.com', verified: true }],
      displayName: 'Existing Person',
    } as any;

    const done = jest.fn();

    await findOrCreateGoogleUser('fakeAccessToken', 'fakeRefreshToken', fakeProfile, done);

    expect(done).toHaveBeenCalledWith(null, expect.objectContaining({
      user_id: existing.rows[0].user_id,
      email: 'existinguser@example.com',
    }));

    const count = await pool.query('SELECT COUNT(*) FROM users WHERE email = $1', ['existinguser@example.com']);
    expect(count.rows[0].count).toBe('1');
  });

  it('errors out when the Google profile has no email', async () => {
    const fakeProfile = {
      emails: [],
      displayName: 'No Email Guy',
    } as any;

    const done = jest.fn();

    await findOrCreateGoogleUser('fakeAccessToken', 'fakeRefreshToken', fakeProfile, done);

    expect(done).toHaveBeenCalledWith(expect.objectContaining({
      message: 'Google account has no email',
    }));
  });
});
