import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { trainingPhases } from '@/lib/training-phases'
import { denyUnauthorized } from '@/lib/auth'

export async function GET(req: Request) {
  const denied = denyUnauthorized(req)
  if (denied) return denied

  try {
    const drivers = await prisma.driver.findMany({ orderBy: { createdAt: 'desc' } })
    const result = await Promise.all(drivers.map(async (driver) => {
      const phases = await prisma.phase.findMany({
        where: { driverId: driver.id },
        include: { skills: { include: { progress: true } } },
      })
      const skills = phases.flatMap((phase) => phase.skills)
      return {
        id: driver.id,
        name: driver.name,
        birthDate: driver.birthDate,
        startDate: driver.startDate,
        totalSkills: skills.length,
        completed: skills.filter((skill) => skill.progress?.status === 'completed').length,
        inProgress: skills.filter((skill) => skill.progress?.status === 'in_progress').length,
      }
    }))

    return NextResponse.json(result)
  } catch (error) {
    console.error('GET /api/drivers error:', error)
    return NextResponse.json({ error: 'Failed to fetch drivers' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const denied = denyUnauthorized(req)
  if (denied) return denied

  try {
    const { name, birthDate, startDate } = await req.json()
    if (!name || !birthDate) {
      return NextResponse.json({ error: 'Name and birthDate required' }, { status: 400 })
    }

    const driver = await prisma.driver.create({
      data: {
        name,
        birthDate: new Date(birthDate),
        startDate: startDate ? new Date(startDate) : new Date(),
        phases: {
          create: trainingPhases.map((phase) => ({
            orderIndex: phase.orderIndex,
            title: phase.title,
            description: phase.description,
            skills: {
              create: phase.skills.map((skill, index) => ({
                orderIndex: index + 1,
                title: skill.title,
                description: skill.description,
                teachingNotes: skill.teachingNotes,
              })),
            },
          })),
        },
      },
    })

    return NextResponse.json(driver, { status: 201 })
  } catch (error) {
    console.error('POST /api/drivers error:', error)
    return NextResponse.json({ error: 'Failed to create driver' }, { status: 500 })
  }
}
