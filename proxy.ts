import { NextResponse, type NextRequest } from 'next/server'
import { denyUnauthorized } from '@/lib/auth'

// No matcher: pages, API routes, image optimization and static files all need the password.
export function proxy(req: NextRequest) {
  return denyUnauthorized(req) ?? NextResponse.next()
}
