import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Lets the app run with the variable names a hosting panel typically has (e.g. Hostinger), so no one has to paste a
 * connection string or secret key:
 *
 * - DATABASE_URL   ← DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD (password is URL-encoded for you)
 * - APP_URL        ← PUBLIC_URL
 * - UPLOAD_DIR     ← <HIMBRIDGE_DATA_DIR>/uploads (outside the deployed code, so redeploys keep uploads)
 * - BETTER_AUTH_SECRET ← generated once and kept in <HIMBRIDGE_DATA_DIR>/auth-secret (readable only by the app user)
 *
 * Values that are already set always win. Safe to call more than once.
 */
export function applyEnvFallbacks(env: NodeJS.ProcessEnv = process.env) {
  if (!env.DATABASE_URL && env.DB_NAME && env.DB_USER) {
    const host = env.DB_HOST || 'localhost';
    const port = env.DB_PORT || '3306';
    const auth = `${encodeURIComponent(env.DB_USER)}:${encodeURIComponent(env.DB_PASSWORD ?? '')}`;
    env.DATABASE_URL = `mysql://${auth}@${host}:${port}/${encodeURIComponent(env.DB_NAME)}`;
  }
  if (!env.APP_URL && env.PUBLIC_URL) env.APP_URL = env.PUBLIC_URL;

  const dataDir = env.HIMBRIDGE_DATA_DIR;
  if (!env.UPLOAD_DIR && dataDir) env.UPLOAD_DIR = path.join(dataDir, 'uploads');

  if (!env.BETTER_AUTH_SECRET) {
    if (env.NEXT_PHASE === 'phase-production-build') {
      // `next build` only needs a value to pass validation; the real secret is loaded when the server starts.
      env.BETTER_AUTH_SECRET = 'build-time-placeholder-secret-not-used-at-runtime';
    } else if (dataDir) {
      const file = path.join(dataDir, 'auth-secret');
      if (!existsSync(file)) {
        mkdirSync(dataDir, { recursive: true });
        // 'wx' never overwrites: if two processes race, one write fails and both read the winner's secret.
        try {
          writeFileSync(file, randomBytes(48).toString('base64url'), { mode: 0o600, flag: 'wx' });
        } catch {
          /* another process created it first */
        }
      }
      env.BETTER_AUTH_SECRET = readFileSync(file, 'utf8').trim();
    }
  }
}
