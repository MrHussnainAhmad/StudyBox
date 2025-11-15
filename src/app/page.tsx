import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import Image from 'next/image'
import { formatCurrency } from '@/lib/utils'
import { 
  BookOpen, 
  Users, 
  Award, 
  Clock, 
  Star, 
  ArrowRight,
  Play,
  Shield,
  CheckCircle2,
  Sparkles,
  GraduationCap,
  Globe
} from 'lucide-react'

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
    take: 6,
    orderBy: { createdAt: 'desc' },
  })

  // Calculate stats
  const totalStudents = await prisma.enrollment.count()
  const totalCourses = await prisma.course.count({ where: { published: true, adminApproved: true } })

  return (
    <div className="min-h-screen bg-white">
      {/* Clean Navigation */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <Link href="/" className="flex items-center group">
              <div className="relative w-36 h-24 transition-transform duration-300 group-hover:scale-105">
                <Image 
                  src="/images/logo.png" 
                  alt="StudyBox Logo" 
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            </Link>

            {/* Nav Links */}
            <div className="hidden md:flex items-center space-x-8">
              <Link href="#courses" className="text-gray-700 hover:text-primary-600 font-medium transition-colors">
                Courses
              </Link>
              <Link href="#features" className="text-gray-700 hover:text-primary-600 font-medium transition-colors">
                Features
              </Link>
              <Link href="#reviews" className="text-gray-700 hover:text-primary-600 font-medium transition-colors">
                Reviews
              </Link>
            </div>

            {/* Auth Buttons */}
            <div className="flex items-center space-x-4">
              <Link
                href="/auth/login"
                className="hidden sm:block px-5 py-2.5 text-gray-700 hover:text-primary-600 font-semibold transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/auth/register"
                className="px-6 py-2.5 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-all shadow-sm hover:shadow-md"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-gray-50 to-white pt-20 pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left Content */}
            <div className="text-center lg:text-left">
              {/* Badge */}
              <div className="inline-flex items-center space-x-2 bg-primary-50 px-4 py-2 rounded-full mb-8 border border-primary-100">
                <Sparkles className="w-4 h-4 text-primary-600" />
                <span className="text-sm font-semibold text-primary-700">Join 10,000+ Happy Learners</span>
              </div>

              {/* Heading */}
              <h1 className="text-5xl lg:text-6xl font-bold mb-6 leading-tight text-gray-900">
                Master New Skills<br />
                <span className="text-primary-600">At Your Own Pace</span>
              </h1>

              <p className="text-xl text-gray-600 mb-10 leading-relaxed">
                Learn from world-class instructors. Get certified. Advance your career with expert-led courses.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link
                  href="/auth/register"
                  className="px-8 py-4 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center space-x-2"
                >
                  <span>Start Learning Free</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  href="#courses"
                  className="px-8 py-4 bg-white text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-all border-2 border-gray-200 flex items-center justify-center space-x-2"
                >
                  <Play className="w-5 h-5" />
                  <span>Explore Courses</span>
                </Link>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-8 mt-16 pt-12 border-t border-gray-200">
                <div>
                  <p className="text-3xl font-bold text-gray-900">{totalStudents}+</p>
                  <p className="text-sm text-gray-600 mt-1">Students</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">{totalCourses}+</p>
                  <p className="text-sm text-gray-600 mt-1">Courses</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">4.9★</p>
                  <p className="text-sm text-gray-600 mt-1">Rating</p>
                </div>
              </div>
            </div>

            {/* Right Image */}
            <div className="hidden lg:block">
              <div className="relative">
                <div className="bg-gradient-to-br from-primary-50 to-purple-50 rounded-3xl p-12">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-4 bg-white p-6 rounded-2xl shadow-lg">
                      <div className="w-14 h-14 bg-green-500 rounded-xl flex items-center justify-center">
                        <CheckCircle2 className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">Course Completed!</p>
                        <p className="text-sm text-gray-600">Advanced JavaScript</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 bg-white p-6 rounded-2xl shadow-lg">
                      <div className="w-14 h-14 bg-blue-500 rounded-xl flex items-center justify-center">
                        <GraduationCap className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">Certificate Earned</p>
                        <p className="text-sm text-gray-600">Web Development Pro</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 bg-white p-6 rounded-2xl shadow-lg">
                      <div className="w-14 h-14 bg-purple-500 rounded-xl flex items-center justify-center">
                        <Award className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">Skill Verified</p>
                        <div className="flex items-center space-x-1 mt-1">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Why Choose StudyBox?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Everything you need for a successful learning journey
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: BookOpen,
                color: 'bg-blue-500',
                title: 'Expert Content',
                description: 'Learn from industry professionals'
              },
              {
                icon: Award,
                color: 'bg-purple-500',
                title: 'Get Certified',
                description: 'Earn recognized certificates'
              },
              {
                icon: Clock,
                color: 'bg-orange-500',
                title: 'Learn Anytime',
                description: 'Study at your own schedule'
              },
              {
                icon: Shield,
                color: 'bg-green-500',
                title: 'Lifetime Access',
                description: 'Access courses forever'
              }
            ].map((feature, index) => (
              <div 
                key={index}
                className="bg-white rounded-2xl p-8 border border-gray-200 hover:border-primary-300 hover:shadow-lg transition-all duration-300"
              >
                <div className={`w-14 h-14 ${feature.color} rounded-xl flex items-center justify-center mb-6`}>
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Courses Section */}
      <section id="courses" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Featured Courses
            </h2>
            <p className="text-xl text-gray-600">
              Start learning from our expert instructors today
            </p>
          </div>

          {courses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {courses.map((course) => {
                const avgRating = course.reviews.length > 0
                  ? course.reviews.reduce((acc, r) => acc + r.rating, 0) / course.reviews.length
                  : 0

                return (
                  <div 
                    key={course.id} 
                    className="bg-white rounded-2xl overflow-hidden border border-gray-200 hover:border-primary-300 hover:shadow-xl transition-all duration-300"
                  >
                    {/* Thumbnail */}
                    <div className="relative h-48 bg-gray-200 overflow-hidden group">
                      <Image
                        src={course.thumbnailUrl}
                        alt={course.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      
                      {/* Price Badge */}
                      {course.type === 'FREE' ? (
                        <div className="absolute top-4 right-4 px-3 py-1 bg-green-500 text-white rounded-lg text-sm font-semibold">
                          FREE
                        </div>
                      ) : (
                        <div className="absolute top-4 right-4 px-3 py-1 bg-primary-600 text-white rounded-lg text-sm font-semibold">
                          {formatCurrency(course.price - course.discount)}
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-2">
                        {course.title}
                      </h3>
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                        {course.description}
                      </p>
                      
                      {/* Meta */}
                      <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
                        <div className="flex items-center space-x-2">
                          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                            <span className="text-primary-700 font-semibold text-xs">
                              {course.teacher.name.charAt(0)}
                            </span>
                          </div>
                          <span className="text-sm text-gray-700 font-medium">{course.teacher.name}</span>
                        </div>
                        {avgRating > 0 && (
                          <div className="flex items-center space-x-1">
                            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                            <span className="text-sm font-semibold text-gray-900">{avgRating.toFixed(1)}</span>
                          </div>
                        )}
                      </div>

                      {/* Footer */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-1 text-gray-500">
                          <Users className="w-4 h-4" />
                          <span className="text-sm">{course._count.enrollments} students</span>
                        </div>
                        <Link
                          href="/auth/login"
                          className="px-5 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-all font-semibold text-sm"
                        >
                          Enroll Now
                        </Link>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Courses Available Yet</h3>
              <p className="text-gray-600">Check back soon for amazing courses!</p>
            </div>
          )}
        </div>
      </section>

      {/* Reviews Section */}
      <section id="reviews" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              What Students Say
            </h2>
            <p className="text-xl text-gray-600">
              Join thousands of satisfied learners
            </p>
          </div>

          {reviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {reviews.slice(0, 3).map((review) => (
                <div 
                  key={review.id} 
                  className="bg-white rounded-2xl p-8 border border-gray-200 hover:border-primary-200 hover:shadow-lg transition-all duration-300"
                >
                  {/* Stars */}
                  <div className="flex items-center space-x-1 mb-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star 
                        key={i}
                        className={`w-5 h-5 ${
                          i < review.rating 
                            ? 'text-yellow-400 fill-yellow-400' 
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>

                  {/* Comment */}
                  <p className="text-gray-700 mb-6 leading-relaxed">
                    "{review.comment}"
                  </p>

                  {/* Student */}
                  <div className="flex items-center space-x-3 pt-6 border-t border-gray-100">
                    <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-primary-700 font-semibold">
                        {review.student.name.charAt(0).toUpperCase()}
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
          ) : (
            <div className="text-center py-16 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Reviews Yet</h3>
              <p className="text-gray-600 mb-6">Be the first to share your experience!</p>
              <Link
                href="/auth/register"
                className="inline-flex items-center space-x-2 px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-all"
              >
                <span>Start Learning</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6">
            Ready to Start Learning?
          </h2>
          <p className="text-xl text-primary-100 mb-10">
            Join thousands of students transforming their careers with StudyBox
          </p>
          <Link
            href="/auth/register"
            className="inline-flex items-center space-x-2 px-10 py-4 bg-white text-primary-600 rounded-lg font-bold hover:bg-gray-50 transition-all shadow-xl text-lg"
          >
            <span>Get Started for Free</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer - White Background */}
      <footer className="bg-white border-t border-gray-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            {/* Logo & About */}
            <div className="md:col-span-2">
              <div className="relative w-40 h-28 mb-6">
                <Image 
                  src="/images/logo.png" 
                  alt="StudyBox Logo" 
                  fill
                  className="object-contain"
                />
              </div>
              <p className="text-gray-600 leading-relaxed max-w-md">
                Empowering learners worldwide with high-quality, accessible education. Join our community today.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="font-bold text-gray-900 mb-4">Quick Links</h3>
              <ul className="space-y-3">
                <li><Link href="#courses" className="text-gray-600 hover:text-primary-600 transition-colors">Browse Courses</Link></li>
                <li><Link href="/auth/register" className="text-gray-600 hover:text-primary-600 transition-colors">Become a Teacher</Link></li>
                <li><Link href="#" className="text-gray-600 hover:text-primary-600 transition-colors">About Us</Link></li>
                <li><Link href="#" className="text-gray-600 hover:text-primary-600 transition-colors">Contact</Link></li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h3 className="font-bold text-gray-900 mb-4">Legal</h3>
              <ul className="space-y-3">
                <li><Link href="#" className="text-gray-600 hover:text-primary-600 transition-colors">Terms of Service</Link></li>
                <li><Link href="#" className="text-gray-600 hover:text-primary-600 transition-colors">Privacy Policy</Link></li>
                <li><Link href="#" className="text-gray-600 hover:text-primary-600 transition-colors">Cookie Policy</Link></li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t border-gray-200 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-gray-600">© 2024 StudyBox. All rights reserved.</p>
            <div className="flex items-center space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-gray-600 hover:text-primary-600 transition-colors text-sm">Twitter</a>
              <a href="#" className="text-gray-600 hover:text-primary-600 transition-colors text-sm">LinkedIn</a>
              <a href="#" className="text-gray-600 hover:text-primary-600 transition-colors text-sm">Facebook</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}