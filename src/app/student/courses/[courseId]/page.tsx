import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import CoursePlayer from '@/components/student/CoursePlayer'

export default async function StudentCourseViewPage({ 
  params,
  searchParams,
}: { 
  params: Promise<{ courseId: string }>
  searchParams: Promise<{ videoId?: string }>
}) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/auth/login')

  const { courseId } = await params
  const { videoId } = await searchParams

  const enrollment = await prisma.enrollment.findUnique({
    where: {
      courseId_studentId: {
        courseId,
        studentId: session.user.id,
      },
    },
    include: {
      course: {
        include: {
          teacher: { select: { name: true } },
          videos: {
            orderBy: { order: 'asc' },
            include: { quiz: true },
          },
        },
      },
    },
  })

  if (!enrollment) {
    redirect('/student/courses')
  }

  // Get current video (from query param or first video)
  const currentVideoId = videoId || enrollment.course.videos[0]?.id
  const currentVideo = enrollment.course.videos.find((v: any) => v.id === currentVideoId) || enrollment.course.videos[0]

  // Get quiz attempt if exists
  const quizAttempt = currentVideo?.quiz
    ? await prisma.quizAttempt.findUnique({
        where: {
          quizId_studentId: {
            quizId: currentVideo.quiz.id,
            studentId: session.user.id,
          },
        },
      })
    : null

  // Check if can review
  const canReview = !await prisma.review.findUnique({
    where: {
      courseId_studentId: {
        courseId,
        studentId: session.user.id,
      },
    },
  })

  return (
    <CoursePlayer
      enrollment={enrollment}
      currentVideo={currentVideo}
      quizAttempt={quizAttempt}
      canReview={canReview}
      courseId={courseId}
    />
  )
}