import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { formatCurrency, formatDate } from '@/lib/utils'

export default async function TeacherEarningsPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/auth/login')

  const earnings = await prisma.earning.findMany({
    where: { teacherId: session.user.id },
    include: {
      teacher: { select: { name: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  const totalEarnings = earnings.reduce((sum, e) => sum + e.amount, 0)
  const paidOut = earnings.filter((e) => e.paidOut).reduce((sum, e) => sum + e.amount, 0)
  const pending = totalEarnings - paidOut

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Earnings</h1>
        <p className="text-gray-600 mt-2">Track your course revenue</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Total Earnings</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{formatCurrency(totalEarnings)}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Paid Out</p>
          <p className="text-3xl font-bold text-green-600 mt-2">{formatCurrency(paidOut)}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Pending</p>
          <p className="text-3xl font-bold text-orange-600 mt-2">{formatCurrency(pending)}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Earnings History</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Paid Out</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {earnings.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                    No earnings yet
                  </td>
                </tr>
              ) : (
                earnings.map((earning) => (
                  <tr key={earning.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {formatDate(earning.createdAt)}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                      {formatCurrency(earning.amount)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          earning.status === 'PAID'
                            ? 'bg-green-100 text-green-800'
                            : earning.status === 'APPROVED'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {earning.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {earning.paidOut ? formatDate(earning.paidOutAt!) : '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="font-semibold text-blue-900 mb-2">💡 Earning Info</h3>
        <p className="text-sm text-blue-800">
          You earn <strong>$2.00</strong> for each student who enrolls in your paid courses.
          Payouts are processed monthly via Stripe Connect (contact admin for setup).
        </p>
      </div>
    </div>
  )
}