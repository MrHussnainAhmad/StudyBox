import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'STUDENT') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { sessionId } = await req.json()

    // Retrieve session from Stripe
    const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId)

    if (checkoutSession.payment_status !== 'paid') {
      return NextResponse.json({ error: 'Payment not completed' }, { status: 400 })
    }

    const { courseId, studentId, teacherId } = checkoutSession.metadata as {
      courseId: string
      studentId: string
      teacherId: string
    }

    // Check if enrollment already exists
    const existingEnrollment = await prisma.enrollment.findUnique({
      where: {
        courseId_studentId: {
          courseId,
          studentId,
        },
      },
    })

    if (existingEnrollment) {
      return NextResponse.json({ success: true, courseId, alreadyEnrolled: true })
    }

    // Create payment record
    const payment = await prisma.payment.create({
      data: {
        stripePaymentId: checkoutSession.payment_intent as string,
        stripeSessionId: sessionId,
        amount: (checkoutSession.amount_total || 0) / 100,
        currency: checkoutSession.currency || 'usd',
        status: 'COMPLETED',
        courseId,
        studentId,
      },
    })

    // Get course details
    const course = await prisma.course.findUnique({
      where: { id: courseId },
    })

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 })
    }

    // Calculate expiration
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + course.durationDays + course.extraWarningDays)

    // Create enrollment
    await prisma.enrollment.create({
      data: {
        courseId,
        studentId,
        paymentId: payment.id,
        expiresAt,
        progressPercent: 0,
        completedVideos: [],
      },
    })

    // Create teacher earning ($2 per paid enrollment)
    await prisma.earning.create({
      data: {
        teacherId,
        courseId,
        amount: 2.00,
        status: 'APPROVED',
      },
    })

    return NextResponse.json({ 
      success: true, 
      courseId,
      message: 'Enrollment created successfully' 
    })

  } catch (error: any) {
    console.error('Verify session error:', error)
    return NextResponse.json({ 
      error: 'Failed to verify session',
      details: error.message 
    }, { status: 500 })
  }
}