import type { ColumnDefinitions, MigrationBuilder } from 'node-pg-migrate';

export const shorthands: ColumnDefinitions | undefined = undefined;

export async function up(pgm: MigrationBuilder): Promise<void> {
    pgm.addColumn('parties',{
        party_code: {type:'varchar(5)', notNull:true, unique:true}
    })

}

export async function down(pgm: MigrationBuilder): Promise<void> {
    pgm.dropColumn('parties', 'party_code')
}
