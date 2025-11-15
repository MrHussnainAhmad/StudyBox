import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import CourseCard from '@/components/student/CourseCard'

export default async function StudentCoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ cancelled?: string }>
}) {
  const session = await getServerSession(authOptions)
  const { cancelled } = await searchParams

  const courses = await prisma.course.findMany({
    where: {
      published: true,
      adminApproved: true,
    },
    include: {
      teacher: { select: { name: true, image: true } },
      _count: { select: { enrollments: true, videos: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  const enrolledCourseIds = session
    ? (
        await prisma.enrollment.findMany({
          where: { studentId: session.user.id },
          select: { courseId: true },
        })
      ).map((e) => e.courseId)
    : []

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Browse Courses</h1>
        <p className="text-gray-600 mt-2">Explore courses and start learning</p>
      </div>

      {cancelled && (
        <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800">Payment was cancelled. You can try again anytime.</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => (
          <CourseCard
            key={course.id}
            course={course}
            isEnrolled={enrolledCourseIds.includes(course.id)}
          />
        ))}
      </div>
    </div>
  )
}