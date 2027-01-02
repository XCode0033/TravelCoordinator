import { afterAll, beforeAll, beforeEach, describe, expect, it } from '@jest/globals'
import request from 'supertest'
import app from '../src/app'
import { pool } from '../src/config/db'

const PASSWORD = 'Minecraft123'
const OWNER_EMAIL = 'partytests-owner@example.com'
const MEMBER_EMAIL = 'partytests-member@example.com'
const OUTSIDER_EMAIL = 'partytests-outsider@example.com'

type Agent = ReturnType<typeof request.agent>
type TestUser = { agent: Agent, user_id: number }

let owner: TestUser
let member: TestUser
let outsider: TestUser

async function createUser(email: string): Promise<TestUser> {
  const agent = request.agent(app)
  const register = await agent
    .post('/api/auth/register')
    .send({ email, display_name: 'PartyTester', password: PASSWORD })
  expect(register.status).toBe(201)

  const login = await agent
    .post('/api/auth/login')
    .send({ email, password: PASSWORD })
  expect(login.status).toBe(200)

  return { agent, user_id: register.body.user.user_id }
}

async function createParty(user: TestUser, party_name = 'Test party') {
  const res = await user.agent.post('/api/me/createParty').send({ party_name })
  expect(res.status).toBe(201)
  return res.body.party as { party_id: number, party_name: string, party_code: string, created_by: number }
}

function joinParty(user: TestUser, party: { party_code: string }) {
  return user.agent
    .post('/api/me/joinPartyByCode')
    .send({ party_code: party.party_code })
}

async function deleteTestUsers() {
  await pool.query('DELETE FROM users WHERE email = ANY($1)', [
    [OWNER_EMAIL, MEMBER_EMAIL, OUTSIDER_EMAIL],
  ])
}

beforeAll(async () => {
  await deleteTestUsers()
  owner = await createUser(OWNER_EMAIL)
  member = await createUser(MEMBER_EMAIL)
  outsider = await createUser(OUTSIDER_EMAIL)
})

afterAll(async () => {
  await deleteTestUsers()
  await pool.end()
})

describe('Create party', () => {
  it('creates a party and makes the creator its owner', async () => {
    const party = await createParty(owner, 'Japan trip')

    expect(party.party_name).toBe('Japan trip')
    expect(party.created_by).toBe(owner.user_id)
    expect(party.party_code).toHaveLength(5)

    const members = await owner.agent.get(`/api/parties/${party.party_id}/partyMembers`)
    expect(members.status).toBe(200)
    expect(members.body.memberCount).toBe(1)
    expect(members.body.partyMembers[0]).toMatchObject({ user_id: owner.user_id, role: 'owner' })
  })

  it('returns 400 when party_name is shorter than 3 characters', async() => {
    const res = await owner.agent.post('/api/me/createParty')
    .send({party_name:'ja'})
    .expect(400)
  })
  it('returns 401 without a token', async()=>{
    const res = await request(app)
    .post('/api/me/createParty')
    .send({party_name:'Japan trip'})
    .expect(401)
  })
})

describe('Get parties', () => {
  it('only returns parties the user belongs to', async() =>{
    const ownersParty = await createParty(owner)
    const someoneElsesParty = await createParty(member)

    const res = await owner.agent.get('/api/me/parties')
    .expect(200)

    const partyIds = res.body.parties.map((p: { party_id: number }) => p.party_id)
    expect(partyIds).toContain(ownersParty.party_id)
    expect(partyIds).not.toContain(someoneElsesParty.party_id)
  })
  it('returns the role and member count for each party', async () => {
    const party = await createParty(owner, 'Japan trip')
    await joinParty(member, party).expect(201)

    const ownerRes = await owner.agent.get('/api/me/parties').expect(200)
    expect(ownerRes.body.parties).toContainEqual({
      party_id: party.party_id,
      party_name: 'Japan trip',
      role: 'owner',
      member_count: 2,
    })

    const memberRes = await member.agent.get('/api/me/parties').expect(200)
    expect(memberRes.body.parties).toContainEqual({
      party_id: party.party_id,
      party_name: 'Japan trip',
      role: 'member',
      member_count: 2,
    })
  })
  it('returns 404 when the user has no parties', async() => {
    const res = await outsider.agent.get('/api/me/parties')
    .expect(404)
  })
  it('finds a party by id for a member', async () => {
    const party = await createParty(owner, 'Japan trip')
    await joinParty(member, party).expect(201)

    const res = await member.agent.get(`/api/me/parties/${party.party_id}`)
    expect(res.status).toBe(200)
    expect(res.body.party).toEqual({
      party_id: party.party_id,
      party_name: 'Japan trip',
      party_code: party.party_code,
      role: 'member',
    })
  })
  it('returns 404 when a non-member looks up a party by id', async () => {
    const party = await createParty(owner)

    const res = await outsider.agent.get(`/api/me/parties/${party.party_id}`)
    expect(res.status).toBe(404)
    expect(res.body.error).toBe('No party found by that id.')
  })
})

describe('Update party', () => {
  it('owner can rename the party', async () => {
    const party = await createParty(owner, 'Old name')

    const res = await owner.agent
      .patch(`/api/me/parties/${party.party_id}`)
      .send({ party_name: 'New name' })
    expect(res.status).toBe(200)
    expect(res.body.updatedParty.party_name).toBe('New name')
  })
  it('returns 404 when a non-owner tries to rename it', async () => {
    const party = await createParty(owner, 'Old name')
    await joinParty(member, party).expect(201)

    const res = await member.agent
      .patch(`/api/me/parties/${party.party_id}`)
      .send({ party_name: 'New name' })
    expect(res.status).toBe(404)
    expect(res.body.error).toBe('Could not find party by id.')

    const after = await owner.agent.get(`/api/me/parties/${party.party_id}`)
    expect(after.body.party.party_name).toBe('Old name')
  })
})

describe('Delete party', () => {
  it('owner can delete the party', async () => {
    const party = await createParty(owner)

    const res = await owner.agent.delete(`/api/me/deleteParty/${party.party_id}`)
    expect(res.status).toBe(200)
    expect(res.body.deletedParty.party_id).toBe(party.party_id)

    const after = await owner.agent.get(`/api/me/parties/${party.party_id}`)
    expect(after.status).toBe(404)
  })
  it('returns 404 when a non-owner tries to delete it', async () => {
    const party = await createParty(owner)
    await joinParty(member, party).expect(201)

    const res = await member.agent.delete(`/api/me/deleteParty/${party.party_id}`)
    expect(res.status).toBe(404)
    expect(res.body.error).toBe('Could not find party')

    const after = await owner.agent.get(`/api/me/parties/${party.party_id}`)
    expect(after.status).toBe(200)
  })
})

describe('Party codes', () => {
  const FAKE_CODE = '00000'

  it('finds a party by its code', async () => {
    const party = await createParty(owner, 'Japan trip')

    const res = await outsider.agent.get(`/api/me/partyByCode/${party.party_code}`)
    expect(res.status).toBe(200)
    expect(res.body.party).toEqual({
      party_id: party.party_id,
      party_name: 'Japan trip',
      party_code: party.party_code,
    })
  })

  it('returns 404 for a code that does not exist', async () => {
    const res = await owner.agent.get(`/api/me/partyByCode/${FAKE_CODE}`)
    expect(res.status).toBe(404)
    expect(res.body.error).toBe('Could not find party by code')
  })

  it('joining with a valid code adds the user as a member', async () => {
    const party = await createParty(owner)

    const join = await joinParty(member, party)
    expect(join.status).toBe(201)
    expect(join.body.joinedParty).toMatchObject({
      party_id: party.party_id,
      user_id: member.user_id,
      role: 'member',
    })

    const members = await owner.agent.get(`/api/parties/${party.party_id}/partyMembers`)
    expect(members.body.memberCount).toBe(2)
  })

  it('returns 404 when joining with a code that does not exist', async () => {
    const res = await joinParty(member, { party_code: FAKE_CODE })
    expect(res.status).toBe(404)
    expect(res.body.error).toBe('Could not find party by code')
  })

  it('returns 409 when the user is already a member', async () => {
    const party = await createParty(owner)
    await joinParty(member, party).expect(201)

    const secondJoin = await joinParty(member, party)
    expect(secondJoin.status).toBe(409)
    expect(secondJoin.body.error).toBe('You are already a member of this party.')
  })

  it('returns 400 when party_code is missing or the wrong length', async () => {
    const missing = await member.agent.post('/api/me/joinPartyByCode').send({})
    expect(missing.status).toBe(400)
    expect(missing.body.error).toBe('Party code is required.')

    const tooShort = await joinParty(member, { party_code: 'ABC' })
    expect(tooShort.status).toBe(400)
    expect(tooShort.body.error).toBe('Party code must be 5 characters.')
  })
})

describe('Party members', () => {
  let party: Awaited<ReturnType<typeof createParty>>

  beforeEach(async () => {
    party = await createParty(owner)
    const join = await joinParty(member, party)
    expect(join.status).toBe(201)
  })

  describe('View members', () => {
    it('a member can see everyone in the party', async() => {
      const res = await member.agent.get(`/api/parties/${party.party_id}/partyMembers`)
      .expect(200)

      const memberIds = res.body.partyMembers.map((m: { user_id: number }) => m.user_id)
      expect(res.body.memberCount).toBe(2)
      expect(memberIds).toContain(owner.user_id)
      expect(memberIds).toContain(member.user_id)
    })
    it('returns 404 for a non-member', async() => {
      const res = await outsider.agent.get(`/api/parties/${party.party_id}/partyMembers`)
      .expect(404)
      expect(res.body.error).toBe('Could not find party')
    })
  })

  describe('Leave party', () => {
    it('a member can leave', async () => {
      const leave = await member.agent.delete(`/api/parties/${party.party_id}/leave`)
      expect(leave.status).toBe(200)
      expect(leave.body.leftParty.user_id).toBe(member.user_id)

      const members = await owner.agent.get(`/api/parties/${party.party_id}/partyMembers`)
      expect(members.body.memberCount).toBe(1)
    })

    it('returns 409 when the owner tries to leave without transferring ownership', async() => {
      const leave = await owner.agent.delete(`/api/parties/${party.party_id}/leave`)
      expect(leave.status).toBe(409)
    })
    it('returns 404 for a non-member', async() => {
      const leave = await outsider.agent.delete(`/api/parties/${party.party_id}/leave`)
      .expect(404)
      expect(leave.body.error).toBe('Could not find party')
    })
  })

  describe('Transfer ownership', () => {
    it('swaps the roles and updates created_by', async () => {
      const res = await owner.agent.patch(`/api/parties/${party.party_id}/transferOwnership/${member.user_id}`)
      expect(res.status).toBe(200)

      const members = await owner.agent.get(`/api/parties/${party.party_id}/partyMembers`)
      expect(members.body.partyMembers).toEqual(expect.arrayContaining([
        expect.objectContaining({ user_id: member.user_id, role: 'owner' }),
        expect.objectContaining({ user_id: owner.user_id, role: 'member' }),
      ]))

      const row = await pool.query('SELECT created_by FROM parties WHERE party_id = $1', [party.party_id])
      expect(row.rows[0].created_by).toBe(member.user_id)
    })
    it('the old owner can leave after transferring', async () => {
      await owner.agent.patch(`/api/parties/${party.party_id}/transferOwnership/${member.user_id}`).expect(200)

      const leave = await owner.agent.delete(`/api/parties/${party.party_id}/leave`)
      expect(leave.status).toBe(200)
      expect(leave.body.leftParty.user_id).toBe(owner.user_id)
    })
    it('returns 400 when the owner transfers to themselves', async () => {
      const res = await owner.agent.patch(`/api/parties/${party.party_id}/transferOwnership/${owner.user_id}`)
      expect(res.status).toBe(400)
    })
    it('returns 404 when a non-owner tries to transfer', async () => {
      const res = await member.agent.patch(`/api/parties/${party.party_id}/transferOwnership/${outsider.user_id}`)
      expect(res.status).toBe(404)
      expect(res.body.error).toBe('Could not find party, or you are not its owner.')
    })
    it('returns 404 when the target is not in the party, and the owner stays the same', async () => {
      const res = await owner.agent.patch(`/api/parties/${party.party_id}/transferOwnership/${outsider.user_id}`)
      expect(res.status).toBe(404)
      expect(res.body.error).toBe('Could not find that member in this party.')

      const row = await pool.query('SELECT created_by FROM parties WHERE party_id = $1', [party.party_id])
      expect(row.rows[0].created_by).toBe(owner.user_id)
    })
  })

  describe('Remove member', () => {
    it('owner can remove a member', async () => {
      const res = await owner.agent.delete(`/api/parties/${party.party_id}/partyMembers/${member.user_id}`)
      expect(res.status).toBe(200)
      expect(res.body.removedMember.user_id).toBe(member.user_id)

      const members = await owner.agent.get(`/api/parties/${party.party_id}/partyMembers`)
      expect(members.body.memberCount).toBe(1)
    })
    it('returns 400 when the owner tries to remove themselves', async () => {
      const res = await owner.agent.delete(`/api/parties/${party.party_id}/partyMembers/${owner.user_id}`)
      expect(res.status).toBe(400)
    })
    it('returns 404 when a non-owner tries to remove someone', async () => {
      const res = await member.agent.delete(`/api/parties/${party.party_id}/partyMembers/${owner.user_id}`)
      expect(res.status).toBe(404)
      expect(res.body.error).toBe('Could not find party, or you are not its owner.')
    })
    it('returns 404 when the target is not in the party', async () => {
      const res = await owner.agent.delete(`/api/parties/${party.party_id}/partyMembers/${outsider.user_id}`)
      expect(res.status).toBe(404)
      expect(res.body.error).toBe('Could not find that member in this party.')
    })
  })

  describe('Assign role', () => {
    it('owner can change a member to planner or payer', async () => {
      for (const role of ['planner', 'payer']) {
        const res = await owner.agent
          .patch(`/api/parties/${party.party_id}/partyMembers/${member.user_id}/role`)
          .send({ role })
        expect(res.status).toBe(200)
        expect(res.body.updatedMember.role).toBe(role)
      }
    })
    it("returns 400 for an invalid role, including 'owner'", async () => {
      for (const role of ['king', 'owner']) {
        const res = await owner.agent
          .patch(`/api/parties/${party.party_id}/partyMembers/${member.user_id}/role`)
          .send({ role })
        expect(res.status).toBe(400)
      }
    })
    it('returns 400 when the owner changes their own role', async () => {
      const res = await owner.agent
        .patch(`/api/parties/${party.party_id}/partyMembers/${owner.user_id}/role`)
        .send({ role: 'planner' })
      expect(res.status).toBe(400)
      expect(res.body.error).toContain('Cannot change your own role')
    })
    it('returns 404 when a non-owner tries to assign a role', async () => {
      const res = await member.agent
        .patch(`/api/parties/${party.party_id}/partyMembers/${owner.user_id}/role`)
        .send({ role: 'planner' })
      expect(res.status).toBe(404)
      expect(res.body.error).toBe('Could not find party, or you are not its owner.')
    })
  })
})
