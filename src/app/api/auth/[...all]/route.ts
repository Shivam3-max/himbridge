import { toNextJsHandler } from 'better-auth/next-js';
import { auth } from '@/server/auth/auth';

/** Better Auth endpoints: sign-in, sign-out, sessions, email verification, password reset. */
const handler = toNextJsHandler(auth);

// Logs once per process which client-IP headers the hosting proxy sends (names and address counts only, never the
// addresses), to confirm the rate limiter can tell visitors apart.
let ipHeadersLogged = false;
function logIpHeadersOnce(req: Request) {
  if (ipHeadersLogged) return;
  ipHeadersLogged = true;
  const xff = req.headers.get('x-forwarded-for');
  const shape = {
    'x-real-ip': req.headers.has('x-real-ip'),
    'x-forwarded-for': xff ? xff.split(',').length : 0,
    forwarded: req.headers.has('forwarded'),
    'cf-connecting-ip': req.headers.has('cf-connecting-ip'),
  };
  console.log(`[auth] client IP headers seen: ${JSON.stringify(shape)}`);
}

export async function GET(req: Request) {
  logIpHeadersOnce(req);
  return handler.GET(req);
}
export async function POST(req: Request) {
  logIpHeadersOnce(req);
  return handler.POST(req);
}
