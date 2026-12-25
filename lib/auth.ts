import { createHash, timingSafeEqual } from 'node:crypto'

const digest = (value: string) => createHash('sha256').update(value).digest()

function hasValidPassword(header: string | null, expected: string) {
  const [scheme, encoded] = (header ?? '').split(' ')
  if (scheme.toLowerCase() !== 'basic' || !encoded) return false
  const decoded = Buffer.from(encoded, 'base64').toString('utf8')
  // Any username is accepted; only the shared family password matters.
  const password = decoded.slice(decoded.indexOf(':') + 1)
  return timingSafeEqual(digest(password), digest(expected))
}

/**
 * Returns a response to send when the request must be refused, or null when it may proceed.
 * Called from proxy.ts and again in every API handler, so a proxy bypass alone exposes nothing.
 */
export function denyUnauthorized(req: Request): Response | null {
  const expected = process.env.APP_PASSWORD
  if (!expected) {
    return Response.json({ error: 'APP_PASSWORD is not configured' }, { status: 503 })
  }
  if (!hasValidPassword(req.headers.get('authorization'), expected)) {
    return Response.json({ error: 'Authentication required' }, {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Learn2Drive", charset="UTF-8"' },
    })
  }
  // Browsers attach saved Basic credentials to other sites' requests too, so refuse those writes.
  const site = req.headers.get('sec-fetch-site')
  if (!['GET', 'HEAD'].includes(req.method) && (site === 'cross-site' || site === 'same-site')) {
    return Response.json({ error: 'Cross-site request refused' }, { status: 403 })
  }
  return null
}
