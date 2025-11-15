'use client'

import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'

export default function QuizTaker({ quiz, videoId, existingAttempt }: { quiz: any; videoId: string; existingAttempt?: any }) {
  const router = useRouter()
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(!!existingAttempt)
  const [result, setResult] = useState<any>(existingAttempt || null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (Object.keys(answers).length !== quiz.questions.length) {
      toast.error('Please answer all questions')
      return
    }

    setLoading(true)

    const res = await fetch(`/api/quizzes/${quiz.id}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers }),
    })

    const data = await res.json()
    setLoading(false)

    if (res.ok) {
      setResult(data)
      setSubmitted(true)
      if (data.passed) {
        toast.success('Quiz passed! ✅')
      } else {
        toast.error('Quiz failed. You need to re-enroll to retake.')
      }
      router.refresh()
    } else {
      toast.error(data.error || 'Failed to submit quiz')
    }
  }

  if (submitted && result) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-200">
        <div className="text-center">
          <div className={`w-24 h-24 rounded-full mx-auto flex items-center justify-center mb-6 ${
            result.passed ? 'bg-green-100' : 'bg-red-100'
          }`}>
            {result.passed ? (
              <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-12 h-12 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
          </div>

          <h2 className={`text-3xl font-bold mb-2 ${result.passed ? 'text-green-600' : 'text-red-600'}`}>
            {result.passed ? 'Passed!' : 'Failed'}
          </h2>
          <p className="text-xl text-gray-700 mb-6">
            Score: {result.score?.toFixed(1)}% ({result.correctCount}/{result.total})
          </p>

          {result.passed ? (
            <p className="text-gray-600">Great job! You can continue to the next video.</p>
          ) : (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-4">
              <p className="text-yellow-800 text-sm">
                <strong>Note:</strong> You need {quiz.passingScore}% to pass. 
                Quiz can only be attempted once per enrollment. 
                To retake, you must re-enroll in the course after it expires.
              </p>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-200">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Video Quiz</h2>
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
        <p className="text-sm text-yellow-800">
          <strong>⚠️ Important:</strong> Passing score: {quiz.passingScore}% · You can only attempt this quiz <strong>once</strong>. Choose your answers carefully!
        </p>
      </div>

      <div className="space-y-8">
        {quiz.questions.map((question: any, qIdx: number) => (
          <div key={question.id} className="border-b border-gray-200 pb-6 last:border-0">
            <h3 className="font-semibold text-gray-900 mb-4">
              {qIdx + 1}. {question.text}
            </h3>
            <div className="space-y-3">
              {question.choices.map((choice: string, cIdx: number) => (
                <label
                  key={cIdx}
                  className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition ${
                    answers[question.id] === cIdx
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-primary-300'
                  }`}
                >
                  <input
                    type="radio"
                    name={question.id}
                    checked={answers[question.id] === cIdx}
                    onChange={() => setAnswers({ ...answers, [question.id]: cIdx })}
                    className="mr-3"
                  />
                  <span className="text-gray-800">{choice}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading || Object.keys(answers).length !== quiz.questions.length}
        className="mt-8 w-full px-6 py-4 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Submitting...' : 'Submit Quiz (One Attempt Only)'}
      </button>
    </div>
  )
}