import { prisma } from '@/lib/prisma'
import CourseApprovalsList from '@/components/admin/CourseApprovalsList'

export default async function AdminCoursesPage() {
  const courses = await prisma.course.findMany({
    where: {
      adminApproved: false,
      rejectedAt: null,
    },
    include: {
      teacher: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      _count: {
        select: { videos: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Course Approvals</h1>
        <p className="text-gray-600 mt-2">Review and approve courses before publishing</p>
      </div>

      {courses.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-200">
          <p className="text-gray-500">No pending courses</p>
        </div>
      ) : (
        <CourseApprovalsList courses={courses} />
      )}
    </div>
  )
}