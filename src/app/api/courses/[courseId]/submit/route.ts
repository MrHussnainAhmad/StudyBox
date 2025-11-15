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
    
    if (!session || session.user.role !== 'TEACHER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { courseId } = await params

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { videos: true },
    })

    if (!course || course.teacherId !== session.user.id) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 })
    }

    if (course.videos.length === 0) {
      return NextResponse.json({ error: 'Add at least one video' }, { status: 400 })
    }

    const readyVideos = course.videos.filter(v => v.status === 'READY')
    if (readyVideos.length === 0) {
      return NextResponse.json({ error: 'Wait for videos to finish processing' }, { status: 400 })
    }

    // Mark course as submitted (ready for admin review)
    await prisma.course.update({
      where: { id: courseId },
      data: {
        published: false, // Not published yet
        adminApproved: false, // Waiting for approval
        rejectedAt: null,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Submit course error:', error)
    return NextResponse.json({ error: 'Failed to submit course' }, { status: 500 })
  }
}