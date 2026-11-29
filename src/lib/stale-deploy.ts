/**
 * After a new version is deployed, pages that were already open still reference the previous build's server actions
 * and scripts. Using them fails with errors like "Server Action … was not found on the server" or a chunk load error.
 * A single reload fetches the current version and fixes it, so error screens do that automatically (at most once a
 * minute, so a real bug can never cause a reload loop).
 */
const STALE = [
  /server action/i,
  /failed to find server action/i,
  /ChunkLoadError/i,
  /Loading chunk [\w-]+ failed/i,
  /Failed to fetch dynamically imported module/i,
];

export function isStaleDeploymentError(error: unknown) {
  const text = error instanceof Error ? `${error.name} ${error.message}` : String(error ?? '');
  return STALE.some((re) => re.test(text));
}

const KEY = 'hbg-stale-reload';

/** Reloads the page once if it was opened before the current deploy. Returns true when a reload was started. */
export function reloadIfStale(error: unknown) {
  if (typeof window === 'undefined' || !isStaleDeploymentError(error)) return false;
  try {
    const last = Number(sessionStorage.getItem(KEY) || 0);
    if (Date.now() - last < 60_000) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    /* storage unavailable: still reload once */
  }
  window.location.reload();
  return true;
}
