'use client'

import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import toast from 'react-hot-toast'

export default function CourseCard({ course, isEnrolled }: { course: any; isEnrolled: boolean }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const finalPrice = Math.max(0, course.price - course.discount)

  const handleEnroll = async () => {
    if (isEnrolled) {
      router.push(`/student/courses/${course.id}`)
      return
    }

    setLoading(true)

    if (course.type === 'FREE') {
      const res = await fetch(`/api/courses/${course.id}/enroll`, {
        method: 'POST',
      })

      setLoading(false)

      if (res.ok) {
        toast.success('Enrolled successfully!')
        router.push(`/student/courses/${course.id}`)
        router.refresh()
      } else {
        const data = await res.json()
        toast.error(data.error || 'Failed to enroll')
      }
    } else {
      // Paid course - redirect to Stripe
      const res = await fetch('/api/stripe/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId: course.id }),
      })

      const data = await res.json()

      if (res.ok && data.url) {
        // Redirect to Stripe checkout
        window.location.href = data.url
      } else {
        setLoading(false)
        toast.error(data.error || 'Failed to start checkout')
      }
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200 hover:shadow-lg transition">
      <div className="relative h-48 bg-gray-200">
        <Image src={course.thumbnailUrl} alt={course.title} fill className="object-cover" />
        {course.type === 'FREE' ? (
          <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
            FREE
          </div>
        ) : (
          <div className="absolute top-4 right-4 bg-primary-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
            ${finalPrice.toFixed(2)}
            {course.discount > 0 && (
              <span className="ml-1 line-through text-xs opacity-75">${course.price.toFixed(2)}</span>
            )}
          </div>
        )}
      </div>

      <div className="p-6">
        <h3 className="font-bold text-xl text-gray-900 mb-2">{course.title}</h3>
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{course.description}</p>

        <div className="flex items-center justify-between mb-4 text-sm text-gray-500">
          <span>{course.teacher.name}</span>
          <span>{course._count.videos} videos</span>
        </div>

        <button
          onClick={handleEnroll}
          disabled={loading}
          className={`w-full px-4 py-3 rounded-lg font-semibold transition disabled:opacity-50 ${
            isEnrolled
              ? 'bg-green-100 text-green-700 hover:bg-green-200'
              : 'bg-primary-600 text-white hover:bg-primary-700'
          }`}
        >
          {loading ? 'Processing...' : isEnrolled ? 'Go to Course' : 'Enroll Now'}
        </button>
      </div>
    </div>
  )
}