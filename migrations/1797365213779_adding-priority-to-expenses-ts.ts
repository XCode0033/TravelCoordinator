import type { ColumnDefinitions, MigrationBuilder } from 'node-pg-migrate';

export const shorthands: ColumnDefinitions | undefined = undefined;

export async function up(pgm: MigrationBuilder): Promise<void> {
    pgm.addColumn('expenses', {
        priority: {type: 'text', default:'none', notNull:true}
    })

    pgm.addConstraint('expenses', 'priority_scale', {
        check:"priority IN ('none', 'low', 'medium', 'high', 'highest')"
    })
}

export async function down(pgm: MigrationBuilder): Promise<void> {
    pgm.dropConstraint('expenses', 'priority_scale', {
        ifExists:true,
        cascade: true // just for safety purposes incase I add something that's reliant on this.
    })
    pgm.dropColumn('expenses', 'priority')
}
