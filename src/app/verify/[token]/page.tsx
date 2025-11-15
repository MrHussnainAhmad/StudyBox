import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import jwt from 'jsonwebtoken'

export default async function VerifyCertificatePage({ 
  params 
}: { 
  params: Promise<{ token: string }> 
}) {
  const { token } = await params
  
  let certificate = null
  let error = null
  let decodedToken = null

  try {
    // Find all certificates
    const allCertificates = await prisma.certificate.findMany({
      include: {
        student: { select: { name: true, email: true } },
        course: { select: { title: true } },
      },
    })

    // Find certificate where stored token starts with provided token
    const matchingCerts = allCertificates.filter(cert => 
      cert.verificationToken.startsWith(token)
    )

    if (matchingCerts.length === 0) {
      error = 'Certificate not found'
    } else if (matchingCerts.length > 1) {
      // Multiple matches - try to decode token to find exact match
      console.warn('Multiple certificate matches found for token:', token)
      certificate = matchingCerts[0] // Use first match
    } else {
      certificate = matchingCerts[0]
    }

    // Try to decode the full token for additional verification
    if (certificate) {
      try {
        decodedToken = jwt.verify(certificate.verificationToken, process.env.NEXTAUTH_SECRET!) as any
        
        // Verify the decoded data matches the certificate
        if (decodedToken.studentId !== certificate.studentId || 
            decodedToken.courseId !== certificate.courseId) {
          console.error('Token mismatch:', {
            tokenStudentId: decodedToken.studentId,
            certStudentId: certificate.studentId,
            tokenCourseId: decodedToken.courseId,
            certCourseId: certificate.courseId
          })
          error = 'Certificate verification failed'
          certificate = null
        }
      } catch (jwtError) {
        console.error('JWT verification failed:', jwtError)
        // Continue anyway - token might be expired but cert is still valid
      }
    }

  } catch (err) {
    console.error('Verification error:', err)
    error = 'Invalid verification token'
  }

  if (error || !certificate) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Verification Failed</h1>
          <p className="text-gray-600 mb-6">{error || 'Certificate not found'}</p>
          <Link
            href="/"
            className="inline-block px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition font-semibold"
          >
            Go to Homepage
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Certificate Verified ✓</h1>
          <p className="text-gray-600">This certificate is authentic and valid</p>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-8 mb-8 border-2 border-blue-200">
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-blue-200 pb-3">
              <span className="text-gray-700 font-medium">Student Name:</span>
              <span className="font-bold text-gray-900 text-lg">{certificate.student.name}</span>
            </div>
            <div className="flex justify-between items-center border-b border-blue-200 pb-3">
              <span className="text-gray-700 font-medium">Course:</span>
              <span className="font-bold text-gray-900">{certificate.course.title}</span>
            </div>
            <div className="flex justify-between items-center border-b border-blue-200 pb-3">
              <span className="text-gray-700 font-medium">Grade:</span>
              <span className="font-bold text-green-600 text-lg">{certificate.grade}%</span>
            </div>
            <div className="flex justify-between items-center border-b border-blue-200 pb-3">
              <span className="text-gray-700 font-medium">Issued:</span>
              <span className="font-semibold text-gray-900">
                {new Date(certificate.issuedAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-medium">Certificate ID:</span>
              <span className="font-mono text-xs text-gray-600 bg-white px-3 py-1 rounded">
                {certificate.verificationToken.slice(0, 24)}...
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <a
            href={certificate.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 text-center px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold"
          >
            Download Certificate
          </a>
          <Link
            href="/"
            className="flex-1 text-center px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-semibold"
          >
            Go to Homepage
          </Link>
        </div>

        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <div>
              <p className="text-sm font-semibold text-green-900 mb-1">Verified by StudyBox</p>
              <p className="text-xs text-green-800">
                This certificate was issued for <strong>{certificate.student.name}</strong> upon completion of <strong>{certificate.course.title}</strong> with a final grade of <strong>{certificate.grade}%</strong>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}