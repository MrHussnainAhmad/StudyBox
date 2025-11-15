import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generateCertificate } from '@/lib/certificate'

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'STUDENT') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Find all completed enrollments without certificates
    const completedEnrollments = await prisma.enrollment.findMany({
      where: {
        studentId: session.user.id,
        progressPercent: 100,
      },
      include: {
        course: true,
      },
    })

    const generated = []
    const errors = []

    for (const enrollment of completedEnrollments) {
      // Check if certificate already exists
      const existing = await prisma.certificate.findUnique({
        where: {
          courseId_studentId: {
            courseId: enrollment.courseId,
            studentId: session.user.id,
          },
        },
      })

      if (!existing) {
        try {
          const pdfUrl = await generateCertificate(session.user.id, enrollment.courseId)
          generated.push({
            courseId: enrollment.courseId,
            courseTitle: enrollment.course.title,
            pdfUrl,
          })
        } catch (error: any) {
          console.error(`Failed to generate certificate for course ${enrollment.courseId}:`, error)
          errors.push({
            courseId: enrollment.courseId,
            courseTitle: enrollment.course.title,
            error: error.message,
          })
        }
      }
    }

    return NextResponse.json({
      success: true,
      generated: generated.length,
      certificates: generated,
      errors,
    })
  } catch (error: any) {
    console.error('Certificate check error:', error)
    return NextResponse.json({ 
      error: 'Failed to check certificates',
      details: error.message 
    }, { status: 500 })
  }
}