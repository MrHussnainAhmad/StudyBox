import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { stripe } from '@/lib/stripe'

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'STUDENT') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { courseId } = await req.json()

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { teacher: true },
    })

    if (!course || !course.adminApproved || !course.published) {
      return NextResponse.json({ error: 'Course not available' }, { status: 404 })
    }

    if (course.type !== 'PAID') {
      return NextResponse.json({ error: 'Course is free' }, { status: 400 })
    }

    // Check if already enrolled
    const existing = await prisma.enrollment.findUnique({
      where: {
        courseId_studentId: {
          courseId,
          studentId: session.user.id,
        },
      },
    })

    if (existing) {
      return NextResponse.json({ error: 'Already enrolled' }, { status: 400 })
    }

    const finalPrice = Math.max(0, course.price - course.discount)

    if (finalPrice > 4) {
      return NextResponse.json({ error: 'Invalid course price' }, { status: 400 })
    }

    // Create Stripe checkout session
    const checkoutSession = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: course.title,
              description: course.description.substring(0, 300),
              images: [course.thumbnailUrl],
            },
            unit_amount: Math.round(finalPrice * 100), // Convert to cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/student/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/student/courses?cancelled=true`,
      metadata: {
        courseId,
        studentId: session.user.id,
        teacherId: course.teacherId,
      },
    })

    return NextResponse.json({ 
      sessionId: checkoutSession.id, 
      url: checkoutSession.url 
    })
  } catch (error) {
    console.error('Checkout error:', error)
    return NextResponse.json({ error: 'Failed to create checkout' }, { status: 500 })
  }
}