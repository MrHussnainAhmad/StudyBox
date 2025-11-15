'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import MuxPlayer from '@/components/video/MuxPlayer'
import QuizTaker from '@/components/quiz/QuizTaker'
import CommentsSection from '@/components/video/CommentsSection'
import ReviewSection from '@/components/course/ReviewSection'
import toast from 'react-hot-toast'

export default function CoursePlayer({
  enrollment,
  currentVideo,
  quizAttempt,
  canReview,
  courseId,
}: {
  enrollment: any
  currentVideo: any
  quizAttempt: any
  canReview: boolean
  courseId: string
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [watchedDuration, setWatchedDuration] = useState(0)

  const course = enrollment.course
  const videos = course.videos

  // Find current video index
  const currentIndex = videos.findIndex((v: any) => v.id === currentVideo?.id)
  const nextVideo = currentIndex < videos.length - 1 ? videos[currentIndex + 1] : null

  const handleVideoClick = (videoId: string) => {
    router.push(`/student/courses/${courseId}?videoId=${videoId}`)
  }

  const handleVideoEnd = async () => {
    // Mark video as watched
    if (currentVideo && !enrollment.completedVideos.includes(currentVideo.id)) {
      try {
        await fetch(`/api/courses/${courseId}/mark-watched`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ videoId: currentVideo.id }),
        })
        
        toast.success('Video marked as watched!')
        router.refresh()
      } catch (error) {
        console.error('Failed to mark video as watched:', error)
      }
    }

    // Auto-play next video if exists
    if (nextVideo) {
      setTimeout(() => {
        toast.success(`Playing next video: ${nextVideo.title}`)
        handleVideoClick(nextVideo.id)
      }, 2000)
    } else {
      toast.success('Course completed! 🎉')
    }
  }

  const handleTimeUpdate = (currentTime: number) => {
    setWatchedDuration(currentTime)
  }

  const hasQuiz = currentVideo?.quiz
  const isVideoCompleted = enrollment.completedVideos.includes(currentVideo?.id)

  return (
    <div>
      <div className="mb-6">
        <Link href="/student" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
          ← Back to Dashboard
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h1 className="text-2xl font-bold text-gray-900">{course.title}</h1>
              <p className="text-sm text-gray-600 mt-1">By {course.teacher.name}</p>
            </div>

            {currentVideo && currentVideo.muxPlaybackId ? (
              <div className="aspect-video bg-black">
                <MuxPlayer
                  playbackId={currentVideo.muxPlaybackId}
                  title={currentVideo.title}
                  onEnded={handleVideoEnd}
                  onTimeUpdate={handleTimeUpdate}
                />
              </div>
            ) : (
              <div className="aspect-video bg-gray-900 flex items-center justify-center">
                <div className="text-center text-white">
                  <svg className="w-16 h-16 mx-auto mb-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <p>Video is still processing...</p>
                </div>
              </div>
            )}

            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">{currentVideo?.title}</h2>
                {isVideoCompleted && (
                  <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                    ✓ Completed
                  </span>
                )}
              </div>
              <p className="text-gray-600">{currentVideo?.description}</p>
            </div>
          </div>

          {hasQuiz && !quizAttempt && (
            <QuizTaker 
              quiz={currentVideo.quiz} 
              videoId={currentVideo.id}
            />
          )}

          {hasQuiz && quizAttempt && (
            <QuizTaker 
              quiz={currentVideo.quiz} 
              videoId={currentVideo.id}
              existingAttempt={quizAttempt}
            />
          )}

          <CommentsSection videoId={currentVideo?.id || ''} />
          <ReviewSection courseId={courseId} canReview={canReview} />
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 h-fit sticky top-6">
          <div className="mb-6">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-600">Course Progress</span>
              <span className="font-semibold text-primary-600">{enrollment.progressPercent}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-primary-600 h-3 rounded-full transition-all"
                style={{ width: `${enrollment.progressPercent}%` }}
              />
            </div>
          </div>

          <h3 className="font-bold text-gray-900 mb-4">Course Content</h3>
          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {videos.map((video: any, idx: number) => {
              const isCompleted = enrollment.completedVideos.includes(video.id)
              const isCurrent = video.id === currentVideo?.id
              const isProcessing = video.status === 'PROCESSING'

              return (
                <button
                  key={video.id}
                  onClick={() => !isProcessing && handleVideoClick(video.id)}
                  disabled={isProcessing}
                  className={`w-full text-left p-3 rounded-lg border transition ${
                    isCurrent
                      ? 'bg-primary-50 border-primary-500 ring-2 ring-primary-200'
                      : isCompleted
                      ? 'bg-green-50 border-green-200 hover:bg-green-100'
                      : isProcessing
                      ? 'bg-gray-100 border-gray-200 opacity-50 cursor-not-allowed'
                      : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`text-lg font-semibold ${
                      isCurrent ? 'text-primary-600' : 'text-gray-400'
                    }`}>
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className={`font-medium text-sm truncate ${
                        isCurrent ? 'text-primary-900' : 'text-gray-900'
                      }`}>
                        {video.title}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        {isProcessing ? (
                          <span className="text-xs text-yellow-600">Processing...</span>
                        ) : (
                          <span className="text-xs text-gray-600">
                            {Math.floor(video.duration / 60)}min
                          </span>
                        )}
                        {video.quiz && (
                          <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">
                            Quiz
                          </span>
                        )}
                      </div>
                    </div>
                    {isCompleted && (
                      <svg className="w-5 h-5 text-green-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                    {isCurrent && (
                      <svg className="w-5 h-5 text-primary-600 flex-shrink-0 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                </button>
              )
            })}
          </div>

          {enrollment.progressPercent === 100 && (
            <Link
              href="/student/certificates"
              className="mt-6 block w-full text-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold"
            >
              View Certificate
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}