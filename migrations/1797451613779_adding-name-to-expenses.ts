import type { ColumnDefinitions, MigrationBuilder } from 'node-pg-migrate';

export const shorthands: ColumnDefinitions | undefined = undefined;

export async function up(pgm: MigrationBuilder): Promise<void> {
    pgm.addColumn('expenses', {
        name: {type: 'varchar(50)', default:'unnamed', notNull:true}
    })

    pgm.createIndex('expenses', 'name')
}

export async function down(pgm: MigrationBuilder): Promise<void> {
    pgm.dropIndex('expenses', 'name', {ifExists: true})
    pgm.dropColumn('expenses', 'name')
}
