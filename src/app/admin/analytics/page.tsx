import { prisma } from '@/lib/prisma'

export default async function AdminAnalyticsPage() {
  const [
    totalUsers,
    totalCourses,
    totalEnrollments,
    totalRevenue,
    recentEnrollments,
    topCourses,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.course.count({ where: { adminApproved: true } }),
    prisma.enrollment.count(),
    prisma.payment.aggregate({
      where: { status: 'COMPLETED' },
      _sum: { amount: true },
    }),
    prisma.enrollment.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        student: { select: { name: true, email: true } },
        course: { select: { title: true } },
      },
    }),
    prisma.course.findMany({
      take: 5,
      orderBy: { enrollments: { _count: 'desc' } },
      include: {
        _count: { select: { enrollments: true } },
        teacher: { select: { name: true } },
      },
    }),
  ])

  const usersByRole = await prisma.user.groupBy({
    by: ['role'],
    _count: { role: true },
  })

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
        <p className="text-gray-600 mt-2">Platform insights and statistics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Total Users</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{totalUsers}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Active Courses</p>
          <p className="text-3xl font-bold text-green-600 mt-2">{totalCourses}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Total Enrollments</p>
          <p className="text-3xl font-bold text-blue-600 mt-2">{totalEnrollments}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Total Revenue</p>
          <p className="text-3xl font-bold text-purple-600 mt-2">
            ${totalRevenue._sum.amount?.toFixed(2) || '0.00'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Users by Role</h2>
          <div className="space-y-3">
            {usersByRole.map((item) => (
              <div key={item.role} className="flex items-center justify-between">
                <span className="text-gray-700 font-medium">{item.role}</span>
                <span className="text-2xl font-bold text-gray-900">{item._count.role}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Top Courses</h2>
          <div className="space-y-3">
            {topCourses.map((course, idx) => (
              <div key={course.id} className="flex items-start gap-3">
                <span className="text-2xl font-bold text-gray-300">{idx + 1}</span>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">{course.title}</p>
                  <p className="text-sm text-gray-600">
                    By {course.teacher.name} · {course._count.enrollments} students
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Recent Enrollments</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Course</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {recentEnrollments.map((enrollment) => (
                <tr key={enrollment.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-900">{enrollment.student.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{enrollment.course.title}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(enrollment.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2 max-w-[100px]">
                        <div
                          className="bg-primary-600 h-2 rounded-full"
                          style={{ width: `${enrollment.progressPercent}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold text-gray-700">
                        {enrollment.progressPercent}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}