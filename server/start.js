// Production entry point. Hostinger's Node.js log viewer reads JSON lines ({timestamp, level, message}),
// so startup details and any crash are written that way before the real server loads.
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const log = (level, message) => console.log(JSON.stringify({ timestamp: new Date().toISOString(), level, message }));

// Optional .env files (values already set in the environment win, and the first file wins over the second):
// 1. <HIMBRIDGE_DATA_DIR>/.env — private, outside the deployed code, so it survives redeploys. Good for secrets.
// 2. <project root>/.env — handy for local development.
const envFiles = [
  process.env.HIMBRIDGE_DATA_DIR && join(process.env.HIMBRIDGE_DATA_DIR, '.env'),
  join(dirname(fileURLToPath(import.meta.url)), '..', '.env'),
].filter(Boolean);
for (const envFile of envFiles) {
  if (!existsSync(envFile) || typeof process.loadEnvFile !== 'function') continue;
  try { process.loadEnvFile(envFile); log('INFO', `Loaded settings from ${envFile}`); } catch (e) { log('WARN', `Could not read ${envFile}: ${e.message}`); }
}

log('INFO', `Starting Himbridge on Node ${process.version}, port ${process.env.PORT || 3870}, database ${process.env.DB_NAME || '(DATABASE_URL)'} @ ${process.env.DB_HOST || 'localhost'}, data dir ${process.env.HIMBRIDGE_DATA_DIR || '(default)'}`);

// No top-level await: Hostinger's runner loads the entry file with require(), which rejects async ES modules.
import('./server.js').then(() => log('INFO', 'Himbridge server loaded')).catch((err) => {
  log('ERROR', `Startup failed: ${err && err.stack ? err.stack : err}`);
  // Keep a minimal responder up so the failure is visible in the logs instead of a silent restart loop.
  createServer((req, res) => { res.writeHead(503, { 'Content-Type': 'text/plain' }); res.end('Himbridge is starting up. Please try again shortly.'); })
    .listen(Number(process.env.PORT) || 3870);
});
