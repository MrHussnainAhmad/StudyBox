import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().min(10).max(500).optional(),
})

export async function POST(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'STUDENT') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { courseId } = await params

    // Check if enrolled
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        courseId_studentId: {
          courseId,
          studentId: session.user.id,
        },
      },
    })

    if (!enrollment) {
      return NextResponse.json({ error: 'Must be enrolled to review' }, { status: 403 })
    }

    // Check if already reviewed
    const existing = await prisma.review.findUnique({
      where: {
        courseId_studentId: {
          courseId,
          studentId: session.user.id,
        },
      },
    })

    if (existing) {
      return NextResponse.json({ error: 'Already reviewed this course' }, { status: 400 })
    }

    const body = await req.json()
    const data = reviewSchema.parse(body)

    const review = await prisma.review.create({
      data: {
        courseId,
        studentId: session.user.id,
        rating: data.rating,
        comment: data.comment || '',
        visible: true,
      },
      include: {
        student: {
          select: { name: true, image: true },
        },
      },
    })

    return NextResponse.json(review)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('Review error:', error)
    return NextResponse.json({ error: 'Failed to add review' }, { status: 500 })
  }
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const { courseId } = await params

    const reviews = await prisma.review.findMany({
      where: {
        courseId,
        visible: true,
      },
      include: {
        student: {
          select: { name: true, image: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(reviews)
  } catch (error) {
    console.error('Reviews fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 })
  }
}