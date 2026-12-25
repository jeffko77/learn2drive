import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { denyUnauthorized } from '@/lib/auth'

export async function GET(req: Request) {
  const denied = denyUnauthorized(req)
  if (denied) return denied

  try {
    const phases = await prisma.phase.findMany({
      orderBy: { orderIndex: 'asc' },
      include: { skills: { orderBy: { orderIndex: 'asc' } } },
    })
    return NextResponse.json(phases)
  } catch {
    return NextResponse.json({ error: 'Failed to fetch phases' }, { status: 500 })
  }
}
