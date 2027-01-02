import type {Request, Response, RequestHandler} from 'express'
// import type {Party} from '../../../types/partyType.js' // not working
import { pool } from '../config/db.js'
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' // no 0/O, 1/I/L — avoids ambiguous codes
function generatePartyCode(): string {
    let code = ''
    for (let i = 0; i < 5; i++) {
        code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]
    }
    return code
}
export const getParties:RequestHandler = async(req,res) => {
    const user_id = req.user?.user_id
    if(!user_id){
        console.log('No user found by id')
        res.status(401).json({message:'No user found by id'})
        return
    }
    try{
        const findParties = await pool.query(
            `
            SELECT
                parties.party_id,
                parties.party_name,
                party_members.role,
                (
                    SELECT COUNT(*)::int
                    FROM party_members AS all_members
                    WHERE all_members.party_id = parties.party_id
                ) AS member_count
            FROM parties
            JOIN party_members ON party_members.party_id = parties.party_id
            WHERE party_members.user_id = $1
            `, [req.user?.user_id]
        )
        if(findParties.rows.length === 0){
            console.log('No parties found')
            res.status(404).json({error:'No parties found.'})
            return;
        }
        
        res.status(200).json({parties:findParties.rows})
    }catch(error){
        console.log('Internal server error 500, parties catch block: ',error );
        res.status(500).json({error:'Internal server error.'});
        return;
    }
}

export const createParty: RequestHandler = async(req, res) => {
    const user_id = req.user?.user_id
    if(!user_id){
        res.status(401).json({message:'No user found.'})
        return
    }
    const {party_name} = req.body

    const client = await pool.connect()
    const MAX_ATTEMPTS = 5
    try{
        await client.query('BEGIN')

        let party
        for(let attempt = 0; attempt < MAX_ATTEMPTS; attempt++){
            const party_code = generatePartyCode()
            const result = await client.query(
                `
                INSERT INTO parties(created_by, party_name, party_code)
                VALUES ($1, $2, $3)
                ON CONFLICT(party_code) DO NOTHING
                RETURNING*
                `, [user_id, party_name, party_code]
            )
            if(result.rows.length > 0){
                party = result.rows[0]
                break
            }
        }
        if(!party){
            await client.query('ROLLBACK')
            console.log('Could not generate a unique party code after retries.')
            res.status(500).json({error:'Could not create party, try again'})
            return
        }

        await client.query(
            `INSERT INTO party_members(party_id, user_id, role) VALUES ($1, $2, 'owner')`,
            [party.party_id, user_id]
        )

        await client.query('COMMIT')
        res.status(201).json({party})
    }catch(error){
        await client.query('ROLLBACK')
        console.error('party catch block internal server error 500: ', error)
        res.status(500).json({error:'Internal server error.'})
    }finally{
        client.release()
    }
}


export const findPartyById:RequestHandler<{id:string}> = async(req,res) => {
    const user_id = req.user?.user_id
    if(!user_id){
        console.log('No user found.')
        res.status(401).json({message:'No user found.'})
        return
    }
    const party_id = req.params.id
    try{
        const findParty = await pool.query(
        `
        SELECT parties.party_id, parties.party_name, parties.party_code, party_members.role
        FROM parties
        JOIN party_members ON party_members.party_id = parties.party_id
        WHERE party_members.user_id = $1 AND parties.party_id = $2
        `, [req.user?.user_id, party_id]
    )

    if(findParty.rows.length === 0){
        console.log('No party found by that id.')
        res.status(404).json({error:'No party found by that id.'})
        return
    }

    res.status(200).json({party:findParty.rows[0]})
    }catch(error){
        console.error('findById catch block internal server error 500: ', error)
        res.status(500).json({error:'Internal server error.'})
        return
    }
}

export const patchParty:RequestHandler<{id:string}> = async(req, res) => {
     const user_id = req.user?.user_id
    if(!user_id){
        console.log('No user found.')
        res.status(401).json({message:'No user found.'})
        return
    }
    const party_id = req.params.id

    try{
        const {party_name} = req.body
        const patch = await pool.query(
            `
            UPDATE parties
            SET
            party_name = COALESCE($1, party_name)
            WHERE created_by = $2 AND party_id = $3
            RETURNING*
            `, [party_name, user_id, party_id]
        )

        if(patch.rows.length === 0){
             console.log('Could not find party by id')
            return res.status(404).json({error:"Could not find party by id."})
        }
        console.log('Party name change success!')
        return res.status(200).json({updatedParty:patch.rows[0]})
    }catch(error){
        console.log('patch party catch block error 500')
        return res.status(500).json({error:'Internal Server Error.'})
    }
}
export const deleteParty: RequestHandler<{id:string}> = async(req, res) => {
    const user_id = req.user?.user_id
    if(!user_id){
        console.log('No user found.')
        res.status(401).json({message:'No user found.'})
        return
    }

    const party_id = req.params.id
    try{
        const findParty = await pool.query(
            `
            SELECT * FROM parties
            WHERE created_by = $1 AND party_id = $2
            `, [user_id, party_id]
        )

        if(findParty.rows.length === 0){
            res.status(404).json({error:'Could not find party'})
            return
        }

        const deleteParty = await pool.query(
            `
            DELETE FROM parties
            WHERE created_by = $1 AND party_id = $2
            RETURNING *
            `, [user_id, party_id]
        )
        console.log('Party deleted successfully.')
        res.status(200).json({deletedParty: deleteParty.rows[0]})
        return
    }catch(error){
        console.log('Delete party catch block internal server error 500: ', error)
        res.status(500).json({error:'Internal server error'})
        return
    }
}

// party memebers


export const getPartyMembers: RequestHandler = async(req, res) => {
    const user_id = req.user?.user_id
    if(!user_id){
        console.log('No user found.')
        res.status(401).json({message:'No user found.'})
        return
    }

    const party_id = req.params.id
    try{
        const findParty = await pool.query(
        `
        SELECT parties.*
        FROM party_members
        JOIN parties ON parties.party_id = party_members.party_id
        WHERE party_members.party_id = $1 AND party_members.user_id = $2
    `, [party_id, user_id]
)

    if(findParty.rows.length === 0){
        res.status(404).json({error:'Could not find party'})
        return
    }


    const showPartyMembers = await pool.query(
            `
            SELECT users.user_id, users.display_name, users.email, party_members.role, party_members.joined_at
            FROM party_members
            JOIN users ON users.user_id = party_members.user_id
            WHERE party_members.party_id = $1
            `, [party_id]
        )

        if(showPartyMembers.rows.length === 0) {
            console.log('No party members found. A party should always have at least an owner')
            return res.status(404).json({error:'No party members found. A party should always have at least an owner.'})
        }

        res.status(200).json({
            partyMembers: showPartyMembers.rows,
            memberCount: showPartyMembers.rows.length
        })
    }catch(error){
        console.log('getPartyMembers catch block internal server error 500: ', error)
        return res.status(500).json({error:'Internal server error'})
    }
}


export const leaveParty:RequestHandler<{id:string}> = async(req, res) => {
    const user_id = req.user?.user_id
    if(!user_id){
        console.log('No user found.')
        res.status(401).json({message:'No user found.'})
        return
    }

    const party_id = req.params.id
    const client = await pool.connect()
    try{
        await client.query('BEGIN')
        // FOR UPDATE locks the party so ownership can't change while we check it
        const findParty = await client.query(
        `
        SELECT parties.created_by
        FROM party_members
        JOIN parties ON parties.party_id = party_members.party_id
        WHERE party_members.party_id = $1 AND party_members.user_id = $2
        FOR UPDATE OF parties
        `, [party_id, user_id]
        )

        if(findParty.rows.length === 0){
            await client.query('ROLLBACK')
            res.status(404).json({error:'Could not find party'})
            return
        }

        if(findParty.rows[0].created_by === user_id){
            await client.query('ROLLBACK')
            res.status(409).json({error:'Transfer ownership before leaving. If you are the only member, delete the party instead.'})
            return
        }

        const leave = await client.query(`
            DELETE 
            FROM party_members
            WHERE party_id = $1 AND user_id = $2
            RETURNING *
            `, [party_id, user_id])

        await client.query('COMMIT')
        res.status(200).json({leftParty:leave.rows[0]})
    }catch(error){
        await client.query('ROLLBACK')
        console.log('leaveParty catch block internal server error 500: ', error)
        return res.status(500).json({error:'Internal server error.'})
    }finally{
        client.release()
    }
}


export const transferOwnership: RequestHandler<{id:string, memberId:string}> = async(req, res) => {
    const user_id = req.user?.user_id
    if(!user_id){
        console.log('No user found.')
        res.status(401).json({message:'No user found.'})
        return
    }

    const party_id = req.params.id
    const member_id = req.params.memberId

    if(member_id === String(user_id)){
        res.status(400).json({error:'You already own this party.'})
        return
    }

    const client = await pool.connect()
    try{
        await client.query('BEGIN')

        const findParty = await client.query(
            `
            SELECT party_id FROM parties
            WHERE party_id = $1 AND created_by = $2
            FOR UPDATE
            `, [party_id, user_id]
        )

        if(findParty.rows.length === 0){
            await client.query('ROLLBACK')
            res.status(404).json({error:'Could not find party, or you are not its owner.'})
            return
        }

        const newOwner = await client.query(
            `
            UPDATE party_members
            SET role = 'owner'
            WHERE party_id = $1 AND user_id = $2
            RETURNING *
            `, [party_id, member_id]
        )

        if(newOwner.rows.length === 0){
            await client.query('ROLLBACK')
            res.status(404).json({error:'Could not find that member in this party.'})
            return
        }

        await client.query(
            `UPDATE party_members SET role = 'member' WHERE party_id = $1 AND user_id = $2`,
            [party_id, user_id]
        )
        await client.query(
            `UPDATE parties SET created_by = $1 WHERE party_id = $2`,
            [member_id, party_id]
        )

        await client.query('COMMIT')
        res.status(200).json({newOwner: newOwner.rows[0]})
    }catch(error){
        await client.query('ROLLBACK')
        console.log('transferOwnership catch block internal server error 500: ', error)
        res.status(500).json({error:'Internal server error.'})
    }finally{
        client.release()
    }
}


export const removeMember: RequestHandler<{id:string, memberId:string}> = async(req, res) => {
    const user_id = req.user?.user_id
    if(!user_id){
        console.log('No user found.')
        res.status(401).json({message:'No user found.'})
        return
    }

    const party_id = req.params.id
    const member_id = req.params.memberId

    if(member_id === String(user_id)){
        res.status(400).json({error:'Use leaveParty to remove yourself.'})
        return
    }

    try{
        const findParty = await pool.query(
            `
            SELECT * FROM parties
            WHERE party_id = $1 AND created_by = $2
            `, [party_id, user_id]
        )

        if(findParty.rows.length === 0){
            res.status(404).json({error:'Could not find party, or you are not its owner.'})
            return
        }

        const removeMember = await pool.query(
            `
            DELETE FROM party_members
            WHERE party_id = $1 AND user_id = $2
            RETURNING *
            `, [party_id, member_id]
        )

        if(removeMember.rows.length === 0){
            res.status(404).json({error:'Could not find that member in this party.'})
            return
        }

        res.status(200).json({removedMember: removeMember.rows[0]})
    }catch(error){
        console.log('removeMember catch block internal server error 500: ', error)
        res.status(500).json({error:'Internal server error.'})
    }
}



export const assignRole: RequestHandler<{id:string, memberId:string}> = async(req, res) => {
    const user_id = req.user?.user_id
    if(!user_id){
        console.log('No user found.')
        res.status(401).json({message:'No user found.'})
        return
    }

    const party_id = req.params.id
    const member_id = req.params.memberId
    const { role } = req.body // already validated/parsed by validateBody(assignRoleValidate) in the route

    if(member_id === String(user_id)){
        res.status(400).json({error:'Cannot change your own role here — use the ownership transfer flow instead.'})
        return
    }

    try{
        const findParty = await pool.query(
            `
            SELECT * FROM parties
            WHERE party_id = $1 AND created_by = $2
            `, [party_id, user_id]
        )

        if(findParty.rows.length === 0){
            res.status(404).json({error:'Could not find party, or you are not its owner.'})
            return
        }

        const updateRole = await pool.query(
            `
            UPDATE party_members
            SET role = $1
            WHERE party_id = $2 AND user_id = $3
            RETURNING *
            `, [role, party_id, member_id]
        )

        if(updateRole.rows.length === 0){
            res.status(404).json({error:'Could not find that member in this party.'})
            return
        }

        res.status(200).json({updatedMember: updateRole.rows[0]})
    }catch(error){
        console.log('assignRole catch block internal server error 500: ', error)
        res.status(500).json({error:'Internal server error.'})
    }
}



// code

export const partyByCode:RequestHandler<{code:string}> = async(req,res)=>{
    const user_id = req.user?.user_id
    if(!user_id){
        console.log('No user found.')
        res.status(401).json({message:'No user found.'})
        return
    }


    const party_code = req.params.code
    try{
        const findByCode = await pool.query(
        `
        SELECT party_code, party_id, party_name
        FROM parties
        WHERE party_code = $1 
        `, [party_code]

        )
        if(findByCode.rows.length === 0){
            console.log('Could not find party by code')
            res.status(404).json({error:'Could not find party by code'})
            return
        }

        res.status(200).json({party:findByCode.rows[0]})
        }catch(error){
            console.log('PartyByCode catch block internal server error 500: ', error)
            res.status(500).json({error:'Internal server error.'})
            return
        }
}

export const joinPartyByCode: RequestHandler = async(req, res) => {
    const user_id = req.user?.user_id
    if(!user_id){
        console.log('No user found.')
        res.status(401).json({message:'No user found.'})
        return
    }

    const {party_code} = req.body
    const client = await pool.connect()
    try{
        await client.query('BEGIN')

        const findByCode = await client.query(
            `
            SELECT party_code, party_id
            FROM parties
            WHERE party_code = $1
            `, [party_code]
        )
        if(findByCode.rows.length === 0){
            await client.query('ROLLBACK')
            console.log('Could not find party by code')
            res.status(404).json({error:'Could not find party by code'})
            return
        }
        const party_id = findByCode.rows[0].party_id

        const join = await client.query(
            `
            INSERT INTO party_members(party_id, user_id)
            VALUES($1, $2)
            RETURNING*
            `, [party_id, user_id]
        )

        await client.query('COMMIT')
        res.status(201).json({joinedParty: join.rows[0]})
    }catch(error: any){
        await client.query('ROLLBACK')
        if(error.code === '23505'){
            console.log('User already a member of this party')
            res.status(409).json({error:'You are already a member of this party.'})
            return
        }
        console.log('joinPartyByCode catch block internal server error 500: ', error)
        res.status(500).json({error:'Internal server error.'})
    }finally{
        client.release()
    }
}