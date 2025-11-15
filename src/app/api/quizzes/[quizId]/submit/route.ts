import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(
  req: Request,
  { params }: { params: Promise<{ quizId: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'STUDENT') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { quizId } = await params

    // Check if already attempted THIS specific quiz
    const existing = await prisma.quizAttempt.findFirst({
      where: {
        quizId: quizId,
        studentId: session.user.id,
      },
    })

    if (existing) {
      return NextResponse.json({ 
        error: 'You have already attempted this quiz',
        attempt: existing 
      }, { status: 400 })
    }

    const { answers } = await req.json()

    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: { video: { include: { course: true } } },
    })

    if (!quiz) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 })
    }

    // Calculate score
    let correctCount = 0
    const gradedAnswers = quiz.questions.map((q: any) => {
      const selectedAnswer = answers[q.id]
      const isCorrect = selectedAnswer === q.correctAnswer
      if (isCorrect) correctCount++
      return {
        questionId: q.id,
        selectedAnswer,
        correct: isCorrect,
      }
    })

    const score = (correctCount / quiz.questions.length) * 100
    const passed = score >= quiz.passingScore

    // Save attempt
    await prisma.quizAttempt.create({
      data: {
        quizId: quizId,
        studentId: session.user.id,
        score,
        passed,
        answers: gradedAnswers,
      },
    })

    // Update enrollment progress
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        courseId_studentId: {
          courseId: quiz.video.courseId,
          studentId: session.user.id,
        },
      },
      include: {
        course: {
          include: {
            videos: {
              include: { quiz: true },
            },
          },
        },
      },
    })

    if (enrollment && passed) {
      const totalVideos = enrollment.course.videos.length
      const completedVideos = new Set(enrollment.completedVideos)
      completedVideos.add(quiz.video.id)

      const progressPercent = Math.round((completedVideos.size / totalVideos) * 100)

      await prisma.enrollment.update({
        where: { id: enrollment.id },
        data: {
          completedVideos: Array.from(completedVideos),
          progressPercent,
        },
      })

      // If 100% complete, generate certificate
      if (progressPercent >= 100) {
        const existingCert = await prisma.certificate.findUnique({
          where: {
            courseId_studentId: {
              courseId: quiz.video.courseId,
              studentId: session.user.id,
            },
          },
        })

        if (!existingCert) {
          try {
            const { generateCertificate } = await import('@/lib/certificate')
            await generateCertificate(session.user.id, quiz.video.courseId)
            console.log('Certificate auto-generated on completion')
          } catch (error) {
            console.error('Auto-certificate generation failed:', error)
          }
        }
      }
    }

    return NextResponse.json({ success: true, score, passed, correctCount, total: quiz.questions.length })
  } catch (error) {
    console.error('Quiz submission error:', error)
    return NextResponse.json({ error: 'Failed to submit quiz' }, { status: 500 })
  }
}