
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import DeletionRequestList from '@/components/admin/DeletionRequestList'

export default async function DeletionRequestsPage() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    redirect('/unauthorized')
  }

  const courses = await prisma.course.findMany({
    where: {
      status: 'PENDING_DELETION',
    },
    include: {
      teacher: true,
    },
    orderBy: {
      updatedAt: 'desc',
    },
  })

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Course Deletion Requests</h1>
      <DeletionRequestList courses={courses} />
    </div>
  )
}
