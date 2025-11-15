import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { formatCurrency, formatDate } from '@/lib/utils'
import PayoutRequestCard from '@/components/admin/PayoutRequestCard'
import { DollarSign } from 'lucide-react'  // Add this

export default async function AdminPayoutsPage() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') redirect('/auth/login')

  const payoutRequests = await prisma.payoutRequest.findMany({
    include: {
      teacher: { 
        select: { 
          name: true, 
          email: true,
          id: true 
        } 
      },
    },
    orderBy: { requestedAt: 'desc' },
  })

  // Calculate teacher balances for each request
  const requestsWithBalance = await Promise.all(
    payoutRequests.map(async (request) => {
      const [earnings, completedPayouts] = await Promise.all([
        prisma.earning.findMany({
          where: { teacherId: request.teacherId },
        }),
        prisma.payoutRequest.findMany({
          where: { 
            teacherId: request.teacherId,
            status: 'COMPLETED'
          },
        }),
      ])

      const totalEarnings = earnings.reduce((sum, e) => sum + e.amount, 0)
      const totalPaidOut = completedPayouts.reduce((sum, p) => sum + p.amount, 0)
      const availableBalance = totalEarnings - totalPaidOut

      return {
        ...request,
        teacherBalance: availableBalance,
        teacherTotalEarnings: totalEarnings,
      }
    })
  )

  // Stats
  const stats = {
    pending: payoutRequests.filter(r => r.status === 'PENDING'),
    approved: payoutRequests.filter(r => r.status === 'APPROVED'),
    completed: payoutRequests.filter(r => r.status === 'COMPLETED'),
    rejected: payoutRequests.filter(r => r.status === 'REJECTED'),
  }

  const totalPending = stats.pending.reduce((sum, r) => sum + r.amount, 0)
  const totalApproved = stats.approved.reduce((sum, r) => sum + r.amount, 0)
  const totalCompleted = stats.completed.reduce((sum, r) => sum + r.amount, 0)

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Teacher Payouts</h1>
        <p className="text-gray-600 mt-2">Manage teacher payout requests</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6 border-2 border-yellow-200">
          <p className="text-sm font-medium text-gray-600">Pending Requests</p>
          <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.pending.length}</p>
          <p className="text-sm text-gray-500 mt-1">{formatCurrency(totalPending)}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border-2 border-blue-200">
          <p className="text-sm font-medium text-gray-600">Approved</p>
          <p className="text-3xl font-bold text-blue-600 mt-2">{stats.approved.length}</p>
          <p className="text-sm text-gray-500 mt-1">{formatCurrency(totalApproved)}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border-2 border-green-200">
          <p className="text-sm font-medium text-gray-600">Completed</p>
          <p className="text-3xl font-bold text-green-600 mt-2">{stats.completed.length}</p>
          <p className="text-sm text-gray-500 mt-1">{formatCurrency(totalCompleted)}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border-2 border-red-200">
          <p className="text-sm font-medium text-gray-600">Rejected</p>
          <p className="text-3xl font-bold text-red-600 mt-2">{stats.rejected.length}</p>
        </div>
      </div>

      {/* Pending Requests */}
      {stats.pending.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
            <span className="w-3 h-3 bg-yellow-500 rounded-full mr-2 animate-pulse"></span>
            Pending Requests ({stats.pending.length})
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {requestsWithBalance
              .filter(r => r.status === 'PENDING')
              .map((request) => (
                <PayoutRequestCard key={request.id} request={request} />
              ))}
          </div>
        </div>
      )}

      {/* Approved Requests */}
      {stats.approved.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
            <span className="w-3 h-3 bg-blue-500 rounded-full mr-2"></span>
            Approved Requests ({stats.approved.length})
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {requestsWithBalance
              .filter(r => r.status === 'APPROVED')
              .map((request) => (
                <PayoutRequestCard key={request.id} request={request} />
              ))}
          </div>
        </div>
      )}

      {/* Completed Requests */}
      {stats.completed.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Completed Payouts ({stats.completed.length})
          </h2>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Teacher</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Requested</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Completed</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {requestsWithBalance
                    .filter(r => r.status === 'COMPLETED')
                    .map((request) => (
                      <tr key={request.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{request.teacher.name}</p>
                            <p className="text-xs text-gray-500">{request.teacher.email}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-gray-900">
                          {formatCurrency(request.amount)}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {formatDate(request.requestedAt)}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {request.processedAt ? formatDate(request.processedAt) : '-'}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {request.adminNotes || '-'}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Rejected Requests */}
      {stats.rejected.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Rejected Requests ({stats.rejected.length})
          </h2>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Teacher</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Requested</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rejected</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {requestsWithBalance
                    .filter(r => r.status === 'REJECTED')
                    .map((request) => (
                      <tr key={request.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{request.teacher.name}</p>
                            <p className="text-xs text-gray-500">{request.teacher.email}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-gray-900">
                          {formatCurrency(request.amount)}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {formatDate(request.requestedAt)}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {request.rejectedAt ? formatDate(request.rejectedAt) : '-'}
                        </td>
                        <td className="px-6 py-4 text-sm text-red-600">
                          {request.adminNotes || 'No reason provided'}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {payoutRequests.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-200">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <DollarSign className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500">No payout requests yet</p>
        </div>
      )}
    </div>
  )
}