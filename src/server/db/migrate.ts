import path from 'node:path';
import { drizzle } from 'drizzle-orm/mysql2';
import { migrate } from 'drizzle-orm/mysql2/migrator';
import { createMysqlPool } from './connection';

/**
 * Applies pending migrations from ./drizzle. Used by `npm run db:migrate` and on app start-up.
 * A MySQL named lock makes it safe when several app processes start at the same time.
 */
export async function runMigrations(databaseUrl: string | undefined, migrationsFolder = path.join(process.cwd(), 'drizzle')) {
  if (!databaseUrl) throw new Error('DATABASE_URL is not set');
  const pool = createMysqlPool(databaseUrl, 1);
  const conn = await pool.getConnection();
  try {
    const [[lock]] = (await conn.query("SELECT GET_LOCK('himbridge_migrations', 120) AS ok")) as unknown as [[{ ok: number }]];
    if (lock?.ok !== 1) throw new Error('Timed out waiting for another process to finish migrations');
    try {
      await migrate(drizzle(conn, { mode: 'default' }), { migrationsFolder });
    } finally {
      await conn.query("SELECT RELEASE_LOCK('himbridge_migrations')");
    }
  } finally {
    conn.release();
    await pool.end();
  }
}
