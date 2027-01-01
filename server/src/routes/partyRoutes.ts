import {Router} from 'express'
import { verifyAuth } from '../middleware/requireAuth.js';
import {assignRoleValidate, createPartyValidate, joinPartyValidate } from '../schemas/parties.schema.js';
import { createParty, deleteParty, findPartyById, getParties, removeMember, assignRole, partyByCode, joinPartyByCode, patchParty, getPartyMembers, leaveParty, transferOwnership } from '../controllers/parties.js';
import { validateBody } from '../middleware/zod-validation.js';
import { verify } from 'node:crypto';
const router = Router()

router.get('/me/parties', (verifyAuth), getParties)
router.get('/me/partyByCode/:code', (verifyAuth), partyByCode)
router.post('/me/createParty', (verifyAuth), validateBody(createPartyValidate), createParty)
router.post('/me/joinPartyByCode', (verifyAuth), validateBody(joinPartyValidate), joinPartyByCode)
router.delete('/me/deleteParty/:id', (verifyAuth), deleteParty)


router.get('/me/parties/:id', (verifyAuth), findPartyById)
router.delete('/parties/:id/partyMembers/:memberId', (verifyAuth), removeMember)

router.patch('/parties/:id/partyMembers/:memberId/role', (verifyAuth), validateBody(assignRoleValidate), assignRole)

router.patch('/me/parties/:id', (verifyAuth), validateBody(createPartyValidate), patchParty)
router.get('/parties/:id/partyMembers', (verifyAuth), getPartyMembers)
router.delete('/parties/:id/leave', (verifyAuth), leaveParty)
router.patch('/parties/:id/transferOwnership/:memberId', (verifyAuth), transferOwnership)
export default router;