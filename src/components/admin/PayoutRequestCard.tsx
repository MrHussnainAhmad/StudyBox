'use client'

import { useState } from 'react'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Check, X, DollarSign, User, Calendar, MessageSquare } from 'lucide-react'
import toast from 'react-hot-toast'

interface PayoutRequestCardProps {
  request: any
}

export default function PayoutRequestCard({ request }: PayoutRequestCardProps) {
  const [loading, setLoading] = useState(false)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [showCompleteModal, setShowCompleteModal] = useState(false)
  const [adminNotes, setAdminNotes] = useState('')

  const handleAction = async (action: 'APPROVE' | 'REJECT' | 'COMPLETE', notes?: string) => {
    setLoading(true)

    try {
      const res = await fetch(`/api/admin/payouts/${request.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action,
          adminNotes: notes || adminNotes 
        }),
      })

      const data = await res.json()

      if (res.ok) {
        toast.success(data.message)
        setShowRejectModal(false)
        setShowCompleteModal(false)
        setAdminNotes('')
        window.location.reload()
      } else {
        toast.error(data.error || `Failed to ${action.toLowerCase()} request`)
      }
    } catch (error) {
      console.error('Action error:', error)
      toast.error('An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-all">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Left Side - Teacher Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">
                  {request.teacher.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <p className="font-bold text-lg text-gray-900">{request.teacher.name}</p>
                <p className="text-sm text-gray-500">{request.teacher.email}</p>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-center space-x-2 text-gray-600">
                <DollarSign className="w-4 h-4" />
                <span>Amount: <strong className="text-gray-900">{formatCurrency(request.amount)}</strong></span>
              </div>
              <div className="flex items-center space-x-2 text-gray-600">
                <Calendar className="w-4 h-4" />
                <span>Requested: {formatDate(request.requestedAt)}</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-600">
                <User className="w-4 h-4" />
                <span>Available Balance: <strong className="text-green-600">{formatCurrency(request.teacherBalance)}</strong></span>
              </div>
            </div>

            {request.notes && (
              <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                <div className="flex items-start space-x-2">
                  <MessageSquare className="w-4 h-4 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-gray-700">Teacher's Note:</p>
                    <p className="text-sm text-gray-600 mt-1">{request.notes}</p>
                  </div>
                </div>
              </div>
            )}

            {request.bankDetails && (
              <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                <p className="text-xs font-semibold text-blue-900 mb-1">Bank Details:</p>
                <p className="text-sm text-blue-700 whitespace-pre-wrap">{request.bankDetails}</p>
              </div>
            )}
          </div>

          {/* Right Side - Actions */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-4 border-2 border-yellow-300 mb-4">
                <p className="text-sm text-yellow-800 mb-1">Teacher Total Earnings</p>
                <p className="text-2xl font-black text-yellow-900">{formatCurrency(request.teacherTotalEarnings)}</p>
              </div>

              {request.amount > request.teacherBalance && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                  <p className="text-xs font-semibold text-red-900">⚠️ Insufficient Balance</p>
                  <p className="text-xs text-red-700 mt-1">
                    Request amount exceeds available balance by {formatCurrency(request.amount - request.teacherBalance)}
                  </p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              {request.status === 'PENDING' && (
                <>
                  <button
                    onClick={() => handleAction('APPROVE')}
                    disabled={loading}
                    className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 flex items-center justify-center space-x-2"
                  >
                    <Check className="w-5 h-5" />
                    <span>Approve Request</span>
                  </button>
                  <button
                    onClick={() => setShowRejectModal(true)}
                    disabled={loading}
                    className="w-full px-4 py-3 bg-white border-2 border-red-300 text-red-600 rounded-xl font-semibold hover:bg-red-50 transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
                  >
                    <X className="w-5 h-5" />
                    <span>Reject Request</span>
                  </button>
                </>
              )}

              {request.status === 'APPROVED' && (
                <button
                  onClick={() => setShowCompleteModal(true)}
                  disabled={loading}
                  className="w-full px-4 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl font-semibold hover:from-green-700 hover:to-green-800 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 flex items-center justify-center space-x-2"
                >
                  <DollarSign className="w-5 h-5" />
                  <span>Mark as Paid</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Reject Payout Request</h3>
            <p className="text-sm text-gray-600 mb-4">
              Please provide a reason for rejecting this request:
            </p>
            <textarea
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
              placeholder="Reason for rejection..."
            />
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowRejectModal(false)}
                className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => handleAction('REJECT')}
                disabled={loading || !adminNotes.trim()}
                className="flex-1 px-4 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition disabled:opacity-50"
              >
                {loading ? 'Rejecting...' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Complete Modal */}
      {showCompleteModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Mark as Paid</h3>
            <p className="text-sm text-gray-600 mb-4">
              Confirm that you have sent <strong className="text-green-600">{formatCurrency(request.amount)}</strong> to <strong>{request.teacher.name}</strong>.
            </p>
            <textarea
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="Payment confirmation notes (optional)..."
            />
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowCompleteModal(false)}
                className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => handleAction('COMPLETE')}
                disabled={loading}
                className="flex-1 px-4 py-3 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Confirm Payment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}