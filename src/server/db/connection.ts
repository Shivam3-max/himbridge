import mysql from 'mysql2/promise';

/**
 * MySQL / MariaDB connection pool shared by the app, the migration runner and the seed script.
 * DATABASE_URL looks like mysql://user:password@host:3306/database (URL-encode special characters in the password,
 * e.g. @ → %40, ! → %21, # → %23).
 *
 * Shared hosting limits connections per database user, so the pool is kept small. Every connection runs in UTC so
 * CURRENT_TIMESTAMP defaults match the UTC values Drizzle writes.
 */
export function createMysqlPool(databaseUrl: string, connectionLimit = 5) {
  const url = new URL(databaseUrl);
  if (url.protocol !== 'mysql:') throw new Error('DATABASE_URL must start with mysql://');
  const pool = mysql.createPool({
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.replace(/^\//, '')),
    connectionLimit,
    waitForConnections: true,
    enableKeepAlive: true,
    charset: 'utf8mb4',
    timezone: 'Z',
    supportBigNumbers: true,
    multipleStatements: false,
  });
  pool.on('connection', (conn) => {
    conn.query("SET time_zone = '+00:00'");
  });
  return pool;
}
