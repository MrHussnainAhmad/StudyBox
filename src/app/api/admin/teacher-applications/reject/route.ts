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

    const { applicationId, reason } = await req.json()

    await prisma.teacherApplication.update({
      where: { id: applicationId },
      data: {
        status: 'REJECTED',
        reviewedAt: new Date(),
        rejectionReason: reason,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Reject teacher error:', error)
    return NextResponse.json({ error: 'Failed to reject teacher' }, { status: 500 })
  }
}