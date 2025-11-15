import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'STUDENT') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Await params
    const { courseId } = await params

    const course = await prisma.course.findUnique({
      where: { id: courseId },
    })

    if (!course || !course.adminApproved || !course.published) {
      return NextResponse.json({ error: 'Course not available' }, { status: 404 })
    }

    if (course.type !== 'FREE') {
      return NextResponse.json({ error: 'Course requires payment' }, { status: 400 })
    }

    // Check if already enrolled
    const existing = await prisma.enrollment.findUnique({
      where: {
        courseId_studentId: {
          courseId,
          studentId: session.user.id,
        },
      },
    })

    if (existing) {
      return NextResponse.json({ error: 'Already enrolled' }, { status: 400 })
    }

    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + course.durationDays + course.extraWarningDays)

    await prisma.enrollment.create({
      data: {
        courseId,
        studentId: session.user.id,
        expiresAt,
        progressPercent: 0,
        completedVideos: [],
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Enrollment error:', error)
    return NextResponse.json({ error: 'Failed to enroll' }, { status: 500 })
  }
}