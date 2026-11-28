import type { ColumnDefinitions, MigrationBuilder } from 'node-pg-migrate';

export const shorthands: ColumnDefinitions | undefined = undefined;

export async function up(pgm: MigrationBuilder): Promise<void> {
    pgm.createTable('parties', {
        party_id: 'id',
        party_name:{type:'text', notNull:true},
        created_at: {
            type:"timestamptz",
            notNull:true,
            default: pgm.func('current_timestamp')
        },
        created_by: {
            notNull:true,
            type: 'integer',
            references:'users(user_id)',
            onDelete:'CASCADE'
        }

    })

    pgm.createTable('party_members', {
        party_id: {
            type: 'integer',
            references: 'parties(party_id)',
            notNull:true,
            onDelete:'CASCADE'
        },
        user_id: {
            notNull:true,
            type: 'integer',
            references: 'users(user_id)',
            onDelete:'CASCADE'
        },
        role: {type: 'text', notNull:true, default: 'member'},
        joined_at:{
            type:'timestamptz',
            notNull:true,
            default: pgm.func('current_timestamp')
        }
    });

    pgm.addConstraint('party_members', 'party_members_pkey', {
        primaryKey: ['party_id', 'user_id']
    })
}

export async function down(pgm: MigrationBuilder): Promise<void> {
    pgm.dropTable('party_members')
    pgm.dropTable('parties')
}


