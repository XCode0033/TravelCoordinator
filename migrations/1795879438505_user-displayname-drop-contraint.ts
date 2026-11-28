import type { ColumnDefinitions, MigrationBuilder } from 'node-pg-migrate';

export const shorthands: ColumnDefinitions | undefined = undefined;

export async function up(pgm: MigrationBuilder): Promise<void> {
    pgm.dropConstraint('users', 'users_display_name_key');
}

export async function down(pgm: MigrationBuilder): Promise<void> {
    pgm.addConstraint('users', 'users_display_name_key', {unique:'display_name'});
}
