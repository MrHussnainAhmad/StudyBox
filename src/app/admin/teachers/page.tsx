import { prisma } from '@/lib/prisma'
import TeacherApplicationsList from '@/components/admin/TeacherApplicationsList'

export default async function AdminTeachersPage() {
  const applications = await prisma.teacherApplication.findMany({
    where: { status: 'PENDING' },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true,
        },
      },
    },
    orderBy: { submittedAt: 'desc' },
  })

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Teacher Applications</h1>
        <p className="text-gray-600 mt-2">Review and approve teacher applications</p>
      </div>

      {applications.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-200">
          <p className="text-gray-500">No pending applications</p>
        </div>
      ) : (
        <TeacherApplicationsList applications={applications} />
      )}
    </div>
  )
}