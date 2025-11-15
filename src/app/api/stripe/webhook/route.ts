import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'
import Stripe from 'stripe'

export async function POST(req: Request) {
  try {
    const body = await req.text()
    const signature = headers().get('stripe-signature')

    if (!signature) {
      return NextResponse.json({ error: 'No signature' }, { status: 400 })
    }

    let event: Stripe.Event

    try {
      event = stripe.webhooks.constructEvent(
        body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET!
      )
    } catch (err: any) {
      console.error('Webhook signature verification failed:', err.message)
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    // Handle checkout.session.completed
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session

      const { courseId, studentId, teacherId } = session.metadata as {
        courseId: string
        studentId: string
        teacherId: string
      }

      // Create payment record
      const payment = await prisma.payment.create({
        data: {
          stripePaymentId: session.payment_intent as string,
          stripeSessionId: session.id,
          amount: (session.amount_total || 0) / 100,
          currency: session.currency || 'usd',
          status: 'COMPLETED',
          courseId,
          studentId,
        },
      })

      // Calculate expiration date
      const course = await prisma.course.findUnique({
        where: { id: courseId },
      })

      const expiresAt = new Date()
      expiresAt.setDate(expiresAt.getDate() + (course?.durationDays || 30) + (course?.extraWarningDays || 7))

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

      console.log(`Enrollment created for student ${studentId} in course ${courseId}`)
    }

    // Handle payment_intent.payment_failed
    if (event.type === 'payment_intent.payment_failed') {
      const paymentIntent = event.data.object as Stripe.PaymentIntent
      console.error('Payment failed:', paymentIntent.id)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Webhook failed' }, { status: 500 })
  }
}