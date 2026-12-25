import { NextRequest, NextResponse } from 'next/server'
import { denyUnauthorized } from '@/lib/auth'

type Params = { params: Promise<{ id: string }> }

export async function POST(req: NextRequest, { params }: Params) {
  const denied = denyUnauthorized(req)
  if (denied) return denied

  await params
  return NextResponse.json({ error: 'Driver notes are not available in this database schema' }, { status: 501 })
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const denied = denyUnauthorized(req)
  if (denied) return denied

  await params
  return NextResponse.json({ error: 'Driver notes are not available in this database schema' }, { status: 501 })
}
