import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import CertificateCard from '@/components/student/CertificateCard'
import GenerateCertificatesButton from '@/components/student/GenerateCertificatesButton'

export default async function StudentCertificatesPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/auth/login')

  const [certificates, completedEnrollments] = await Promise.all([
    prisma.certificate.findMany({
      where: { studentId: session.user.id },
      include: {
        course: { 
          select: { 
            title: true, 
            thumbnailUrl: true,
            teacher: { select: { name: true } }
          } 
        },
      },
      orderBy: { issuedAt: 'desc' },
    }),
    prisma.enrollment.findMany({
      where: {
        studentId: session.user.id,
        progressPercent: 100,
      },
      include: {
        course: { select: { title: true } },
      },
    }),
  ])

  // Find completed courses without certificates
  const completedWithoutCerts = completedEnrollments.filter(enrollment => 
    !certificates.some(cert => cert.courseId === enrollment.courseId)
  )

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Certificates</h1>
        <p className="text-gray-600 mt-2">Your earned achievements</p>
      </div>

      {completedWithoutCerts.length > 0 && (
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-blue-900 mb-2">
                You have {completedWithoutCerts.length} completed course{completedWithoutCerts.length > 1 ? 's' : ''} without certificate{completedWithoutCerts.length > 1 ? 's' : ''}
              </h3>
              <ul className="text-sm text-blue-800 mb-4 space-y-1">
                {completedWithoutCerts.map(e => (
                  <li key={e.id}>• {e.course.title}</li>
                ))}
              </ul>
              <GenerateCertificatesButton />
            </div>
          </div>
        </div>
      )}

      {certificates.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-200">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <p className="text-gray-500 mb-6">
            {completedWithoutCerts.length > 0 
              ? 'Click the button above to generate your certificates!' 
              : 'No certificates earned yet.'}
          </p>
          <p className="text-sm text-gray-400 mb-6">
            Complete courses to earn certificates that you can share and download.
          </p>
          <Link
            href="/student/courses"
            className="inline-block px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold"
          >
            Browse Courses
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {certificates.map((cert) => (
            <CertificateCard key={cert.id} certificate={cert} />
          ))}
        </div>
      )}
    </div>
  )
}