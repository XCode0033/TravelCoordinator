
import type {MigrationBuilder} from 'node-pg-migrate'

export async function up(pgm: MigrationBuilder):Promise<void>{
    pgm.createTable('users', {
        id: 'id',
        email: {type: 'text', notNull:true, unique:true},
        password_hash: {notNull:false, type:'text'},
        display_name: {notNull:true, type: 'text'},
        created_at: {
            type: 'timestamptz',
            notNull:true,
            default: pgm.func('current_timestamp')
        }
    })
}
export async function down(pgm:MigrationBuilder): Promise<void>{
    pgm.dropTable('users');
}