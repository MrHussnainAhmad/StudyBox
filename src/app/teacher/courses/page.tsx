
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { PlusCircle } from 'lucide-react'

export default async function TeacherCoursesPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/auth/login')

  const courses = await prisma.course.findMany({
    where: {
      teacherId: session.user.id,
    },
    orderBy: {
      createdAt: 'desc',
    },
  })

  return (
    <div className="p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Courses</h1>
        <Link href="/teacher/courses/create">
          <span className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-white hover:bg-primary-700">
            <PlusCircle size={20} />
            Create New Course
          </span>
        </Link>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <Link href={`/teacher/courses/${course.id}`} key={course.id}>
            <div className="overflow-hidden rounded-lg border bg-white shadow-sm transition-shadow hover:shadow-md">
              <div className="p-6">
                <h3 className="text-lg font-semibold">{course.title}</h3>
                <p className="mt-2 text-sm text-gray-500">
                  {course.isPublished ? 'Published' : 'Draft'}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
