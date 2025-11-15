import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'

export default async function StudentDashboard() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/auth/login')

  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: session.user.id },
    include: {
      course: {
        include: {
          teacher: { select: { name: true } },
          videos: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  const enrolled = enrollments.filter(e => e.progressPercent < 100)
  const completed = enrollments.filter(e => e.progressPercent === 100)

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Learning</h1>
        <p className="text-gray-600 mt-2">Track your progress and continue learning</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Enrolled Courses</p>
          <p className="text-3xl font-bold text-blue-600 mt-2">{enrolled.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Completed Courses</p>
          <p className="text-3xl font-bold text-green-600 mt-2">{completed.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Certificates Earned</p>
          <p className="text-3xl font-bold text-purple-600 mt-2">{completed.length}</p>
        </div>
      </div>

      {enrolled.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Current Courses</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enrolled.map((enrollment) => (
              <div key={enrollment.id} className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200 hover:shadow-lg transition">
                <div className="relative h-48 bg-gray-200">
                  <Image
                    src={enrollment.course.thumbnailUrl}
                    alt={enrollment.course.title}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="p-6">
                  <h3 className="font-bold text-gray-900 mb-2">{enrollment.course.title}</h3>
                  <p className="text-sm text-gray-600 mb-4">By {enrollment.course.teacher.name}</p>
                  
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Progress</span>
                      <span className="font-semibold text-primary-600">{enrollment.progressPercent}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full transition-all"
                        style={{ width: `${enrollment.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <Link
                    href={`/student/courses/${enrollment.course.id}`}
                    className="block w-full text-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold"
                  >
                    Continue Learning
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {completed.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Completed Courses</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {completed.map((enrollment) => (
              <div key={enrollment.id} className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200 hover:shadow-lg transition">
                <div className="relative h-48 bg-gray-200">
                  <Image
                    src={enrollment.course.thumbnailUrl}
                    alt={enrollment.course.title}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                    Completed
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="font-bold text-gray-900 mb-2">{enrollment.course.title}</h3>
                  <p className="text-sm text-gray-600 mb-4">By {enrollment.course.teacher.name}</p>
                  
                  <Link
                    href={`/student/certificates?course=${enrollment.course.id}`}
                    className="block w-full text-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold"
                  >
                    View Certificate
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {enrollments.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-200">
          <p className="text-gray-500 mb-4">You haven't enrolled in any courses yet.</p>
          <Link
            href="/student/courses"
            className="inline-block px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold"
          >
            Browse Courses
          </Link>
        </div>
      )}
    </div>
  )
}