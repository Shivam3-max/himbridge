import type { MySqlRawQueryResult } from 'drizzle-orm/mysql2';

/** Rows matched by an UPDATE / changed by a DELETE (MySQL has no RETURNING). */
export const affected = (result: MySqlRawQueryResult) => result[0].affectedRows;
/** Id of the row created by a single-row INSERT. */
export const insertedId = (result: MySqlRawQueryResult) => result[0].insertId;
