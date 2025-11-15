
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function POST(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'TEACHER') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { courseId } = await params;

  const course = await prisma.course.findUnique({
    where: { id: courseId, teacherId: session.user.id },
  })

  if (!course) {
    return NextResponse.json({ error: 'Course not found' }, { status: 404 })
  }

  await prisma.course.update({
    where: { id: courseId },
    data: { status: 'PENDING_DELETION' },
  })

  return NextResponse.json({ message: 'Deletion request successful' })
}
