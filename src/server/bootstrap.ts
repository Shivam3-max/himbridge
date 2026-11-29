import { randomUUID } from 'node:crypto';
import { hashPassword, verifyPassword } from 'better-auth/crypto';
import { and, eq } from 'drizzle-orm';
import { db } from './db/client';
import { runMigrations } from './db/migrate';
import { account, user } from './db/schema';

/**
 * Runs once when the server starts (see src/instrumentation.ts):
 * 1. applies pending database migrations — shared hosting has no separate release step;
 * 2. makes sure an admin exists. While there is no admin and HIMBRIDGE_ADMIN_EMAIL + HIMBRIDGE_ADMIN_PASSWORD are set,
 *    it creates that account — or, if someone already registered that email, promotes it only when the password
 *    matches (so nobody can claim admin by registering the address first). Remove the password variable afterwards.
 */
export async function bootstrap() {
  await runMigrations(process.env.DATABASE_URL);
  console.log('[startup] database migrations up to date');

  const hasAdmin = await db.query.user.findFirst({ where: eq(user.role, 'admin'), columns: { id: true } });
  if (hasAdmin) return;

  const email = (process.env.HIMBRIDGE_ADMIN_EMAIL ?? '').trim().toLowerCase();
  const password = process.env.HIMBRIDGE_ADMIN_PASSWORD ?? '';
  if (!email || password.length < 8) {
    console.warn('[startup] No admin account yet: set HIMBRIDGE_ADMIN_EMAIL and HIMBRIDGE_ADMIN_PASSWORD (8+ characters), then restart.');
    return;
  }

  const existing = await db.query.user.findFirst({ where: eq(user.email, email), columns: { id: true } });
  if (existing) {
    const login = await db.query.account.findFirst({
      where: and(eq(account.userId, existing.id), eq(account.providerId, 'credential')),
      columns: { password: true },
    });
    if (!login?.password || !(await verifyPassword({ hash: login.password, password }))) {
      console.warn(`[startup] ${email} already exists with a different password; not promoting it to admin.`);
      return;
    }
    await db.update(user).set({ role: 'admin', emailVerified: true }).where(eq(user.id, existing.id));
    console.log(`[startup] promoted ${email} to admin`);
    return;
  }

  const id = randomUUID();
  await db.transaction(async (tx) => {
    await tx.insert(user).values({
      id,
      role: 'admin',
      name: 'Himbridge Operations',
      email,
      company: 'Himbridge Global',
      country: 'India',
      emailVerified: true,
    });
    await tx
      .insert(account)
      .values({ id: randomUUID(), accountId: id, providerId: 'credential', userId: id, password: await hashPassword(password) });
  });
  console.log(`[startup] created admin account ${email}`);
}
