import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { courseId, reason } = await req.json()

    // Mark course as rejected with deletion timestamp
    const deletionTime = new Date()
    deletionTime.setHours(deletionTime.getHours() + 12)

    await prisma.course.update({
      where: { id: courseId },
      data: {
        rejectedAt: deletionTime,
        rejectionReason: reason,
      },
    })

    // TODO: Schedule deletion job (implement in scripts/cleanup-rejected-courses.ts)
    // For Vercel, use Vercel Cron Jobs or external service like Inngest/QStash

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Reject course error:', error)
    return NextResponse.json({ error: 'Failed to reject course' }, { status: 500 })
  }
}