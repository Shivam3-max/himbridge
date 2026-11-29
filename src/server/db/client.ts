import 'server-only';
import { drizzle } from 'drizzle-orm/mysql2';
import type { Pool } from 'mysql2/promise';
import { env, isProduction } from '@/config/env';
import { createMysqlPool } from './connection';
import * as schema from './schema';

// Re-use one connection pool across hot reloads in development.
const globalForDb = globalThis as unknown as { mysqlPool?: Pool };

const pool = globalForDb.mysqlPool ?? createMysqlPool(env.DATABASE_URL, isProduction ? 5 : 3);
if (!isProduction) globalForDb.mysqlPool = pool;

export const db = drizzle(pool, { schema, mode: 'default' });
export type Db = typeof db;
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
export { schema };
