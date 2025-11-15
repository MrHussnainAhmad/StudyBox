import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import Image from 'next/image'
import { formatCurrency } from '@/lib/utils'

export default async function HomePage() {
  const courses = await prisma.course.findMany({
    where: { published: true, adminApproved: true },
    include: {
      teacher: { select: { name: true } },
      _count: { select: { enrollments: true } },
      reviews: { where: { visible: true } },
    },
    take: 6,
    orderBy: { createdAt: 'desc' },
  })

  const reviews = await prisma.review.findMany({
    where: { visible: true },
    include: {
      student: { select: { name: true, image: true } },
      course: { select: { title: true } },
    },
    take: 3,
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              Learn Without Limits
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 mb-8">
              Access world-class courses, earn certificates, and advance your career with StudyBox
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/auth/register"
                className="px-8 py-4 bg-white text-primary-600 rounded-lg font-bold hover:bg-primary-50 transition text-lg"
              >
                Get Started Free
              </Link>
              <Link
                href="/student/courses"
                className="px-8 py-4 bg-primary-500 text-white rounded-lg font-bold hover:bg-primary-400 transition text-lg border-2 border-white"
              >
                Browse Courses
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Courses */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Featured Courses</h2>
          <p className="text-xl text-gray-600">Start learning from our expert instructors</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {courses.map((course) => {
            const avgRating = course.reviews.length > 0
              ? course.reviews.reduce((acc, r) => acc + r.rating, 0) / course.reviews.length
              : 0

            return (
              <div key={course.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition">
                <div className="relative h-56 bg-gray-200">
                  <Image
                    src={course.thumbnailUrl}
                    alt={course.title}
                    fill
                    className="object-cover"
                  />
                  {course.type === 'FREE' ? (
                    <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                      FREE
                    </div>
                  ) : (
                    <div className="absolute top-4 right-4 bg-primary-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                      {formatCurrency(course.price - course.discount)}
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <h3 className="font-bold text-xl text-gray-900 mb-2">{course.title}</h3>
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">{course.description}</p>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm text-gray-500">By {course.teacher.name}</span>
                    {avgRating > 0 && (
                      <div className="flex items-center">
                        <span className="text-yellow-500 mr-1">★</span>
                        <span className="text-sm font-semibold">{avgRating.toFixed(1)}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">{course._count.enrollments} students</span>
                    <Link
                      href={`/auth/login`}
                      className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold text-sm"
                    >
                      Enroll Now
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Reviews */}
      {reviews.length > 0 && (
        <div className="bg-gray-50 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">What Students Say</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {reviews.map((review) => (
                <div key={review.id} className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                  <div className="flex items-center mb-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span key={i} className={`text-xl ${i < review.rating ? 'text-yellow-500' : 'text-gray-300'}`}>
                        ★
                      </span>
                    ))}
                  </div>
                  <p className="text-gray-700 mb-4">{review.comment}</p>
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-primary-200 rounded-full flex items-center justify-center mr-3">
                      <span className="text-primary-700 font-semibold">
                        {review.student.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{review.student.name}</p>
                      <p className="text-sm text-gray-500">{review.course.title}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CTA */}
      <div className="bg-primary-600 text-white py-16">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-4xl font-bold mb-4">Ready to Start Learning?</h2>
          <p className="text-xl text-primary-100 mb-8">
            Join thousands of students learning with StudyBox
          </p>
          <Link
            href="/auth/register"
            className="inline-block px-8 py-4 bg-white text-primary-600 rounded-lg font-bold hover:bg-primary-50 transition text-lg"
          >
            Sign Up Now
          </Link>
        </div>
      </div>
    </div>
  )
}