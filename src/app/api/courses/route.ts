import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const courseSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  thumbnailUrl: z.string().url(),
  certificateBackgroundUrl: z.string().url().optional().or(z.literal('')),
  type: z.enum(['FREE', 'PAID']),
  price: z.number().min(0).max(4),
  durationDays: z.number().min(1),
  extraWarningDays: z.number().min(0),
})

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'TEACHER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!session.user.verified) {
      return NextResponse.json({ error: 'Teacher not verified' }, { status: 403 })
    }

    const body = await req.json()
    const validated = courseSchema.parse(body)

    const course = await prisma.course.create({
      data: {
        title: validated.title,
        description: validated.description,
        thumbnailUrl: validated.thumbnailUrl,
        certificateBackgroundUrl: validated.certificateBackgroundUrl || null,
        type: validated.type,
        price: validated.price,
        discount: 0,
        durationDays: validated.durationDays,
        extraWarningDays: validated.extraWarningDays,
        teacherId: session.user.id,
        published: false,
        adminApproved: false,
      },
    })

    return NextResponse.json({ success: true, courseId: course.id })
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('Validation error:', error.errors)
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    console.error('Course creation error:', error)
    return NextResponse.json({ error: 'Failed to create course' }, { status: 500 })
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const published = searchParams.get('published')

    const where = published === 'true' 
      ? { published: true, adminApproved: true }
      : {}

    const courses = await prisma.course.findMany({
      where,
      include: {
        teacher: { select: { name: true, image: true } },
        _count: { select: { enrollments: true, videos: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(courses)
  } catch (error) {
    console.error('Courses fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch courses' }, { status: 500 })
  }
}