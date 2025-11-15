import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import CourseManager from '@/components/teacher/CourseManager'

export default async function CourseManagePage({ 
  params 
}: { 
  params: Promise<{ courseId: string }> 
}) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'TEACHER') redirect('/unauthorized')

  // Await params in Next.js 15+
  const { courseId } = await params

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      videos: {
        orderBy: { order: 'asc' },
        include: { quiz: true },
      },
    },
  })

  if (!course || course.teacherId !== session.user.id) {
    redirect('/teacher/courses')
  }

  return <CourseManager course={course} />
}