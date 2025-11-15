'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import Link from 'next/link'

export default function QuizPage({ 
  params 
}: { 
  params: { courseId: string; videoId: string } 
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [courseId, setCourseId] = useState<string>('')
  const [videoId, setVideoId] = useState<string>('')
  const [questions, setQuestions] = useState([
    { text: '', choices: ['', '', '', ''], correctAnswer: 0 }
  ])
  const [passingScore, setPassingScore] = useState(70)

  useEffect(() => {
    Promise.resolve(params).then((resolvedParams) => {
      setCourseId(resolvedParams.courseId)
      setVideoId(resolvedParams.videoId)
    })
  }, [params])

  const addQuestion = () => {
    setQuestions([...questions, { text: '', choices: ['', '', '', ''], correctAnswer: 0 }])
  }

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index))
  }

  const updateQuestion = (index: number, field: string, value: any) => {
    const updated = [...questions]
    updated[index] = { ...updated[index], [field]: value }
    setQuestions(updated)
  }

  const updateChoice = (qIndex: number, cIndex: number, value: string) => {
    const updated = [...questions]
    updated[qIndex].choices[cIndex] = value
    setQuestions(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (questions.some(q => !q.text || q.choices.some(c => !c))) {
      toast.error('Please fill in all questions and choices')
      return
    }

    setLoading(true)

    const res = await fetch(`/api/courses/${courseId}/videos/${videoId}/quiz`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questions, passingScore }),
    })

    setLoading(false)

    if (res.ok) {
      toast.success('Quiz created successfully!')
      router.push(`/teacher/courses/${courseId}`)
    } else {
      const data = await res.json()
      toast.error(data.error || 'Failed to create quiz')
    }
  }

  if (!courseId || !videoId) {
    return <div className="p-8">Loading...</div>
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <Link href={`/teacher/courses/${courseId}`} className="text-primary-600 hover:text-primary-700 text-sm font-medium">
          ← Back to Course
        </Link>
        <h1 className="text-3xl font-bold text-gray-900 mt-4">Create Quiz</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Passing Score (%)
          </label>
          <input
            type="number"
            min="0"
            max="100"
            value={passingScore}
            onChange={(e) => setPassingScore(parseInt(e.target.value))}
            className="w-32 px-4 py-2 rounded-lg border border-gray-300"
          />
        </div>

        {questions.map((question, qIndex) => (
          <div key={qIndex} className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex justify-between items-start mb-4">
              <h3 className="font-semibold text-gray-900">Question {qIndex + 1}</h3>
              {questions.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeQuestion(qIndex)}
                  className="text-red-600 hover:text-red-700 text-sm"
                >
                  Remove
                </button>
              )}
            </div>

            <input
              type="text"
              placeholder="Question text"
              value={question.text}
              onChange={(e) => updateQuestion(qIndex, 'text', e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 mb-4"
              required
            />

            <div className="space-y-3">
              {question.choices.map((choice, cIndex) => (
                <div key={cIndex} className="flex items-center gap-3">
                  <input
                    type="radio"
                    name={`correct-${qIndex}`}
                    checked={question.correctAnswer === cIndex}
                    onChange={() => updateQuestion(qIndex, 'correctAnswer', cIndex)}
                    className="w-4 h-4"
                  />
                  <input
                    type="text"
                    placeholder={`Choice ${cIndex + 1}`}
                    value={choice}
                    onChange={(e) => updateChoice(qIndex, cIndex, e.target.value)}
                    className="flex-1 px-4 py-2 rounded-lg border border-gray-300"
                    required
                  />
                  <span className="text-xs text-gray-500">
                    {question.correctAnswer === cIndex && '✓ Correct'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={addQuestion}
          className="w-full px-4 py-3 border-2 border-dashed border-gray-300 text-gray-600 rounded-lg hover:border-primary-400 hover:text-primary-600 transition"
        >
          + Add Question
        </button>

        <button
          type="submit"
          disabled={loading}
          className="w-full px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold disabled:opacity-50"
        >
          {loading ? 'Creating Quiz...' : 'Create Quiz'}
        </button>
      </form>
    </div>
  )
}