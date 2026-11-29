/**
 * Applies pending database migrations from ./drizzle. Safe to run on every deploy.
 *   npm run db:migrate
 * The app also runs them itself on start-up (src/instrumentation.ts), so shared hosting needs no extra step.
 */
import 'dotenv/config';
import { applyEnvFallbacks } from '../src/config/env-fallbacks';
import { runMigrations } from '../src/server/db/migrate';

applyEnvFallbacks();

runMigrations(process.env.DATABASE_URL)
  .then(() => console.log('Migrations applied.'))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
