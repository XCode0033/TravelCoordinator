import type { ColumnDefinitions, MigrationBuilder } from 'node-pg-migrate';

export const shorthands: ColumnDefinitions | undefined = undefined;

export async function up(pgm: MigrationBuilder): Promise<void> {
    pgm.createTable('expenses', {
        expense_id: 'id',
        party_id: {notNull:false, type:'integer', references:'parties(party_id)', onDelete:'SET NULL'},
        paid_by: {notNull:false, type:'integer', references: 'users(user_id)', onDelete:'SET NULL'},
        description: {notNull:false, type:'text'},
        amount: {notNull:true, type:'integer', default: 0}, 
        currency:{notNull:false, type:'text', default:'USD'},
        created_at:{notNull:true, type:'timestamptz', default:pgm.func('current_timestamp')},
        created_by:{notNull:true, type:'integer', references:'users(user_id)', onDelete:'CASCADE'},
        location: {notNull:false, type:'text'},
        is_estimated: {notNull:true, type:'boolean', default:false}

    })

    pgm.createTable('expense_splits', {
        expense_splits_id: 'id',
        expense_id: {notNull:true, references:'expenses(expense_id)', type:'integer', onDelete:'CASCADE'},
        user_id: {notNull:true, references:'users(user_id)', type:'integer', onDelete:'CASCADE'},
        amount_owed: {notNull:true, type:'integer'},
        is_paid:{notNull:true, type:'boolean', default:false},
        paid_at:{notNull:false, type:'timestamptz'} 
    })

   pgm.addConstraint('expense_splits', 'expense_splits_unique', {
    unique: ['expense_id', 'user_id']
})

    pgm.createTable('payments', {
        payment_id: 'id',
        from_user_id:{notNull:false, type:'integer', references:'users(user_id)', onDelete:'SET NULL'},
        to_user_id: {notNull:false, type:'integer', references:'users(user_id)', onDelete:'SET NULL'},
        party_id:{notNull:false, type:'integer', references:'parties(party_id)', onDelete:'SET NULL'},
        amount: {notNull:false, type:'integer'},
        expense_split_id:{notNull:false, type:'integer', references:'expense_splits(expense_splits_id)', onDelete:'SET NULL'},
        created_at:{notNull:true, type:'timestamptz', default:pgm.func('current_timestamp')}
    })
}

export async function down(pgm: MigrationBuilder): Promise<void> {
    pgm.dropTable('payments')
    pgm.dropTable('expense_splits')
    pgm.dropTable('expenses')
}
