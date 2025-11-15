import { prisma } from '@/lib/prisma'

export default async function AdminDashboard() {
  const [
    totalStudents,
    totalTeachers,
    totalCourses,
    pendingTeachers,
    pendingCourses,
    totalEnrollments,
  ] = await Promise.all([
    prisma.user.count({ where: { role: 'STUDENT' } }),
    prisma.user.count({ where: { role: 'TEACHER', verified: true } }),
    prisma.course.count({ where: { adminApproved: true } }),
    prisma.teacherApplication.count({ where: { status: 'PENDING' } }),
    prisma.course.count({ where: { adminApproved: false, rejectedAt: null } }),
    prisma.enrollment.count(),
  ])

  const stats = [
    { label: 'Total Students', value: totalStudents, color: 'bg-blue-500' },
    { label: 'Active Teachers', value: totalTeachers, color: 'bg-green-500' },
    { label: 'Published Courses', value: totalCourses, color: 'bg-purple-500' },
    { label: 'Total Enrollments', value: totalEnrollments, color: 'bg-yellow-500' },
    { label: 'Pending Teachers', value: pendingTeachers, color: 'bg-orange-500' },
    { label: 'Pending Courses', value: pendingCourses, color: 'bg-red-500' },
  ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">Manage your learning platform</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 ${stat.color} rounded-lg opacity-20`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}