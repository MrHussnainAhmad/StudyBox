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

    const { applicationId } = await req.json()

    const application = await prisma.teacherApplication.findUnique({
      where: { id: applicationId },
    })

    if (!application) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 })
    }

    // Update application and user in transaction
    await prisma.$transaction([
      prisma.teacherApplication.update({
        where: { id: applicationId },
        data: {
          status: 'APPROVED',
          reviewedAt: new Date(),
        },
      }),
      prisma.user.update({
        where: { id: application.userId },
        data: { verified: true },
      }),
    ])

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Approve teacher error:', error)
    return NextResponse.json({ error: 'Failed to approve teacher' }, { status: 500 })
  }
}