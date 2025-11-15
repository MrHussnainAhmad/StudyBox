'use client'

import { useState } from 'react'
import toast from 'react-hot-toast'
import { DollarSign, X, AlertTriangle } from 'lucide-react'

interface RequestPayoutButtonProps {
  availableBalance: number
}

export default function RequestPayoutButton({ availableBalance }: RequestPayoutButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    amount: '',
    notes: '',
    bankDetails: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const amount = parseFloat(formData.amount)
    
    if (!amount || amount <= 0) {
      toast.error('Please enter a valid amount')
      return
    }

    if (amount > availableBalance) {
      toast.error(`Amount cannot exceed available balance ($${availableBalance.toFixed(2)})`)
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/teacher/payout-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount,
          notes: formData.notes,
          bankDetails: formData.bankDetails,
        }),
      })

      const data = await res.json()

      if (res.ok) {
        toast.success(data.message || 'Payout request submitted successfully!')
        setIsModalOpen(false)
        setFormData({ amount: '', notes: '', bankDetails: '' })
        window.location.reload()
      } else {
        toast.error(data.error || 'Failed to submit payout request')
      }
    } catch (error) {
      console.error('Payout request error:', error)
      toast.error('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        disabled={availableBalance <= 0}
        className="px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl font-semibold hover:from-green-700 hover:to-green-800 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
      >
        <DollarSign className="w-5 h-5" />
        <span>Request Payout</span>
      </button>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">Request Payout</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Left Column */}
                <div className="space-y-5">
                  {/* Available Balance */}
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300 rounded-xl p-4">
                    <p className="text-sm text-green-800 mb-1 font-semibold">Available Balance</p>
                    <p className="text-4xl font-black text-green-600">
                      ${availableBalance.toFixed(2)}
                    </p>
                  </div>

                  {/* Amount */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Withdrawal Amount *
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold text-lg">
                        $
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max={availableBalance}
                        required
                        value={formData.amount}
                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 text-lg rounded-xl border-2 border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all outline-none"
                        placeholder="0.00"
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Maximum: ${availableBalance.toFixed(2)}
                    </p>
                  </div>

                  {/* Bank Details */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Bank Account Details *
                    </label>
                    <textarea
                      required
                      value={formData.bankDetails}
                      onChange={(e) => setFormData({ ...formData, bankDetails: e.target.value })}
                      rows={3}
                      className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all outline-none resize-none"
                      placeholder="Bank name, account number, routing, SWIFT, etc."
                    />
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Additional Notes (Optional)
                    </label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      rows={2}
                      className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all outline-none resize-none"
                      placeholder="Any additional information..."
                    />
                  </div>
                </div>

                {/* Right Column - Warning */}
                <div className="flex flex-col">
                  <div className="bg-red-50 border-2 border-red-400 rounded-xl p-5 h-full flex flex-col">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="w-12 h-12 bg-red-500 rounded-xl flex items-center justify-center flex-shrink-0">
                        <AlertTriangle className="w-7 h-7 text-white" />
                      </div>
                      <h3 className="text-lg font-black text-red-900">Important Notice</h3>
                    </div>
                    
                    <div className="space-y-4 flex-1">
                      <div className="bg-white/70 rounded-lg p-4 border border-red-200">
                        <p className="text-sm font-bold text-red-900 mb-2">⚠️ Read Before Submitting</p>
                        <ul className="text-xs text-red-800 space-y-2">
                          <li className="flex items-start">
                            <span className="text-red-500 mr-2 font-bold">1.</span>
                            <span><strong>Double-check your bank details</strong> - we cannot modify them after submission.</span>
                          </li>
                          <li className="flex items-start">
                            <span className="text-red-500 mr-2 font-bold">2.</span>
                            <span>If payment is not received within <strong className="underline">24 hours</strong> after admin approval, contact us immediately.</span>
                          </li>
                          <li className="flex items-start">
                            <span className="text-red-500 mr-2 font-bold">3.</span>
                            <span><strong className="bg-red-200 px-1 rounded">We are NOT responsible</strong> for incorrect details or notifications received after 24 hours.</span>
                          </li>
                        </ul>
                      </div>

                      <div className="bg-yellow-100 border border-yellow-400 rounded-lg p-3">
                        <p className="text-xs font-semibold text-yellow-900">💡 Processing Time</p>
                        <p className="text-xs text-yellow-800 mt-1">
                          Payouts are typically processed within 1 business day after admin approval.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-4 mt-6 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition text-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl font-semibold hover:from-green-700 hover:to-green-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg text-lg"
                >
                  {loading ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}