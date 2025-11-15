
'use client'

import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function DeletionRequestList({ courses }: { courses: any[] }) {
  const router = useRouter()

  const handleApproval = async (courseId: string, approve: boolean) => {
    const action = approve ? 'approve' : 'reject'
    if (confirm(`Are you sure you want to ${action} this deletion request?`)) {
      const res = await fetch(`/api/admin/courses/${courseId}/manage-deletion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approve }),
      })

      if (res.ok) {
        toast.success(`Deletion request ${action}ed.`)
        router.refresh()
      } else {
        const data = await res.json()
        toast.error(data.error || `Failed to ${action} deletion request.`)
      }
    }
  }

  return (
    <div className="mt-6">
      {courses.length === 0 ? (
        <p>No pending deletion requests.</p>
      ) : (
        <div className="space-y-4">
          {courses.map((course) => (
            <div key={course.id} className="flex items-center justify-between rounded-lg border bg-white p-4 shadow-sm">
              <div>
                <h3 className="text-lg font-semibold">{course.title}</h3>
                <p className="text-sm text-gray-500">
                  Requested by: {course.teacher.name}
                </p>
              </div>
              <div className="flex gap-4">
                <button
                  onClick={() => handleApproval(course.id, true)}
                  className="rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleApproval(course.id, false)}
                  className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
