/** Next.js start-up hook: prepares the database before the first request (Node.js runtime only). */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { bootstrap } = await import('./server/bootstrap');
  try {
    await bootstrap();
  } catch (err) {
    // Log loudly but keep serving: pages show an error until the database is reachable.
    console.error('[startup] database setup failed:', err);
  }
}
