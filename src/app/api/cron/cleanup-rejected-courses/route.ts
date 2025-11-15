import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request) {
  try {
    // Verify cron secret (Vercel sets this automatically)
    const authHeader = req.headers.get('authorization')
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const now = new Date()

    const coursesToDelete = await prisma.course.findMany({
      where: {
        rejectedAt: {
          lte: now,
        },
      },
    })

    let deleted = 0

    for (const course of coursesToDelete) {
      await prisma.course.delete({
        where: { id: course.id },
      })
      deleted++
    }

    return NextResponse.json({
      success: true,
      deleted,
      message: `Deleted ${deleted} rejected courses`,
    })
  } catch (error) {
    console.error('Cleanup error:', error)
    return NextResponse.json({ error: 'Cleanup failed' }, { status: 500 })
  }
}