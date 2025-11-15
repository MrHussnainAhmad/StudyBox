import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function TeacherDashboard() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/auth/login')

  if (!session.user.verified) {
    redirect('/teacher/pending-approval')
  }

  const [courses, totalEarnings, totalEnrollments] = await Promise.all([
    prisma.course.findMany({
      where: { teacherId: session.user.id },
      include: { _count: { select: { enrollments: true } } },
    }),
    prisma.earning.aggregate({
      where: { teacherId: session.user.id, status: 'APPROVED' },
      _sum: { amount: true },
    }),
    prisma.enrollment.count({
      where: { course: { teacherId: session.user.id } },
    }),
  ])

  const pendingCourses = courses.filter(c => !c.adminApproved && !c.rejectedAt).length
  const approvedCourses = courses.filter(c => c.adminApproved).length

  return (
    <div>
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Teacher Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage your courses and track earnings</p>
        </div>
        <Link
          href="/teacher/courses/create"
          className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold"
        >
          Create Course
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Total Courses</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{courses.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Approved Courses</p>
          <p className="text-3xl font-bold text-green-600 mt-2">{approvedCourses}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Total Earnings</p>
          <p className="text-3xl font-bold text-blue-600 mt-2">${totalEarnings._sum.amount || 0}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Total Enrollments</p>
          <p className="text-3xl font-bold text-purple-600 mt-2">{totalEnrollments}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Recent Courses</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {courses.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No courses yet. Create your first course!
            </div>
          ) : (
            courses.slice(0, 5).map((course) => (
              <div key={course.id} className="p-6 hover:bg-gray-50 transition">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{course.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{course.description.substring(0, 100)}...</p>
                    <div className="flex items-center space-x-4 mt-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        course.adminApproved 
                          ? 'bg-green-100 text-green-800' 
                          : course.rejectedAt 
                          ? 'bg-red-100 text-red-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {course.adminApproved ? 'Approved' : course.rejectedAt ? 'Rejected' : 'Pending'}
                      </span>
                      <span className="text-sm text-gray-600">{course._count.enrollments} enrollments</span>
                    </div>
                  </div>
                  <Link
                    href={`/teacher/courses/${course.id}`}
                    className="ml-4 px-4 py-2 bg-primary-100 text-primary-700 rounded-lg hover:bg-primary-200 transition text-sm font-medium"
                  >
                    Manage
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}