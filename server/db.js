import mysql from 'mysql2/promise';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scryptSync, randomBytes, timingSafeEqual } from 'node:crypto';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
// Uploaded files live in DATA_DIR/uploads. In production point HIMBRIDGE_DATA_DIR at a folder outside the deployed
// app, so redeploying the code never wipes KYC documents, product photos or shipping documents.
export const DATA_DIR = process.env.HIMBRIDGE_DATA_DIR || join(root, 'data');
mkdirSync(join(DATA_DIR, 'uploads'), { recursive: true });

// ---------- MySQL / MariaDB connection ----------
// Either DATABASE_URL (mysql://user:pass@host:3306/dbname) or the separate DB_* variables.
const fromUrl = process.env.DATABASE_URL ? new URL(process.env.DATABASE_URL) : null;
const config = {
  host: fromUrl?.hostname || process.env.DB_HOST || 'localhost',
  port: Number(fromUrl?.port || process.env.DB_PORT || 3306),
  user: fromUrl ? decodeURIComponent(fromUrl.username) : process.env.DB_USER,
  password: fromUrl ? decodeURIComponent(fromUrl.password) : process.env.DB_PASSWORD,
  database: fromUrl ? decodeURIComponent(fromUrl.pathname.slice(1)) : process.env.DB_NAME,
};

export const pool = mysql.createPool({
  ...config,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_POOL_SIZE) || 5, // shared hosting caps connections per user; keep this small
  charset: 'utf8mb4',
  timezone: 'Z',        // all DATETIME values are UTC
  dateStrings: true,    // return 'YYYY-MM-DD HH:MM:SS' strings, the format the front end expects
  enableKeepAlive: true,
});
pool.on('connection', (c) => { c.query("SET time_zone = '+00:00'"); });

// Small query helpers. `get` → first row or undefined, `all` → rows, `run` → { insertId, changes }.
function helpers(conn) {
  return {
    get: async (sql, ...args) => (await conn.query(sql, args))[0][0],
    all: async (sql, ...args) => (await conn.query(sql, args))[0],
    run: async (sql, ...args) => { const [r] = await conn.query(sql, args); return { insertId: r.insertId, changes: r.affectedRows }; },
  };
}
export const db = helpers(pool);

// Runs fn(tx) inside a transaction on one connection; commits on success, rolls back on any error.
export async function transaction(fn) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(helpers(conn));
    await conn.commit();
    return result;
  } catch (e) {
    await conn.rollback().catch(() => {});
    throw e;
  } finally {
    conn.release();
  }
}

export const PAYMENT_PLAN = [['advance', 30], ['balance', 70]];
export async function createPayments(tx, orderId, total) {
  for (const [stage, pct] of PAYMENT_PLAN) {
    await tx.run('INSERT IGNORE INTO payments (order_id,stage,pct,amount) VALUES (?,?,?,?)', orderId, stage, pct, Math.round(total * pct) / 100);
  }
}

export function hashPassword(pw) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(pw, salt, 64).toString('hex')}`;
}
export function checkPassword(pw, stored) {
  const [salt, hash] = String(stored).split(':');
  if (!salt || !hash) return false;
  const a = Buffer.from(hash, 'hex');
  const b = scryptSync(pw, salt, 64);
  return a.length === b.length && timingSafeEqual(a, b);
}

// ---------- Schema + first run ----------
export async function initDb() {
  if (!config.user || !config.database) {
    throw new Error('Database is not configured: set DB_HOST, DB_PORT, DB_USER, DB_PASSWORD and DB_NAME (or DATABASE_URL).');
  }
  const schema = readFileSync(join(here, 'schema.sql'), 'utf8')
    .split('\n').filter((l) => !l.trim().startsWith('--')).join('\n')
    .split(';').map((s) => s.trim()).filter(Boolean);
  for (const stmt of schema) await pool.query(stmt);

  // First run: create the Himbridge admin account (no demo data) from HIMBRIDGE_ADMIN_EMAIL / HIMBRIDGE_ADMIN_PASSWORD.
  // It is created once, when no admin exists. Vendors, buyers and logistics partners register themselves.
  if (!(await db.get("SELECT 1 FROM users WHERE role='admin' LIMIT 1"))) {
    const email = String(process.env.HIMBRIDGE_ADMIN_EMAIL || '').trim().toLowerCase();
    const password = String(process.env.HIMBRIDGE_ADMIN_PASSWORD || '');
    if (email && password.length >= 8) {
      await db.run("INSERT INTO users (role,name,email,pass_hash,company,country,email_verified) VALUES ('admin','Himbridge Operations',?,?,'Himbridge Global','India',1)",
        email, hashPassword(password));
      console.log(`Created admin account ${email}`);
    } else {
      console.warn('No admin account yet: set HIMBRIDGE_ADMIN_EMAIL and HIMBRIDGE_ADMIN_PASSWORD (8+ characters) and restart.');
    }
  }
  if (!(await db.get('SELECT 1 FROM notices LIMIT 1'))) {
    await db.run('INSERT INTO notices (title,body,tag) VALUES (?,?,?)', 'Founding Vendor Programme open — free Gold tier for first 100 verified manufacturers', 'Apply from the vendor registration page. Verification within 7 working days.', 'Programme');
    await db.run('INSERT INTO notices (title,body,tag) VALUES (?,?,?)', 'Advisory: verify current import duties before confirming US-bound orders', 'Tariff schedules change frequently. Use the landed-cost tool and confirm with your customs broker.', 'Advisory');
  }
}
