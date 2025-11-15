import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const quizSchema = z.object({
  questions: z.array(
    z.object({
      text: z.string(),
      choices: z.array(z.string()).min(2).max(6),
      correctAnswer: z.number(),
      points: z.number().default(1),
    })
  ).min(1),
  passingScore: z.number().min(0).max(100).default(70),
})

export async function POST(
  req: Request,
  { params }: { params: Promise<{ courseId: string; videoId: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'TEACHER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Await params
    const { videoId } = await params

    const video = await prisma.video.findUnique({
      where: { id: videoId },
      include: { course: true },
    })

    if (!video || video.course.teacherId !== session.user.id) {
      return NextResponse.json({ error: 'Video not found' }, { status: 404 })
    }

    const body = await req.json()
    const data = quizSchema.parse(body)

    // Generate unique IDs for questions
    const questionsWithIds = data.questions.map((q, idx) => ({
      ...q,
      id: `q${Date.now()}_${idx}`,
    }))

    const quiz = await prisma.quiz.create({
      data: {
        videoId,
        questions: questionsWithIds,
        passingScore: data.passingScore,
      },
    })

    return NextResponse.json({ success: true, quizId: quiz.id })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('Quiz creation error:', error)
    return NextResponse.json({ error: 'Failed to create quiz' }, { status: 500 })
  }
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ videoId: string }> }
) {
  try {
    // Await params
    const { videoId } = await params

    const quiz = await prisma.quiz.findUnique({
      where: { videoId },
    })

    if (!quiz) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 })
    }

    // Don't send correct answers to client for students
    const session = await getServerSession(authOptions)
    const sanitizedQuestions = quiz.questions.map((q: any) => {
      if (session?.user.role === 'TEACHER' || session?.user.role === 'ADMIN') {
        return q
      }
      // Remove correctAnswer for students
      const { correctAnswer, ...rest } = q
      return rest
    })

    return NextResponse.json({ ...quiz, questions: sanitizedQuestions })
  } catch (error) {
    console.error('Quiz fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch quiz' }, { status: 500 })
  }
}