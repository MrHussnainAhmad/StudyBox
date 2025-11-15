'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'

export default function Comments({ videoId }: { videoId: string }) {
  const { data: session } = useSession()
  const [comments, setComments] = useState<any[]>([])
  const [newComment, setNewComment] = useState('')
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const [replyContent, setReplyContent] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchComments()
  }, [videoId])

  const fetchComments = async () => {
    const res = await fetch(`/api/videos/${videoId}/comments`)
    if (res.ok) {
      const data = await res.json()
      setComments(data)
    }
  }

  const handleAddComment = async () => {
    if (!newComment.trim()) return

    setLoading(true)
    const res = await fetch(`/api/videos/${videoId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: newComment }),
    })

    setLoading(false)

    if (res.ok) {
      toast.success('Comment added')
      setNewComment('')
      fetchComments()
    } else {
      toast.error('Failed to add comment')
    }
  }

  const handleAddReply = async (parentId: string) => {
    if (!replyContent.trim()) return

    setLoading(true)
    const res = await fetch(`/api/videos/${videoId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: replyContent, parentId }),
    })

    setLoading(false)

    if (res.ok) {
      toast.success('Reply added')
      setReplyContent('')
      setReplyTo(null)
      fetchComments()
    } else {
      toast.error('Failed to add reply')
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
      <h3 className="text-xl font-bold text-gray-900 mb-6">
        Comments ({comments.reduce((sum, c) => sum + 1 + (c.replies?.length || 0), 0)})
      </h3>

      {session && (
        <div className="mb-8">
          <textarea
            placeholder="Add a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows={3}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 mb-3"
          />
          <button
            onClick={handleAddComment}
            disabled={loading || !newComment.trim()}
            className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold disabled:opacity-50"
          >
            Comment
          </button>
        </div>
      )}

      <div className="space-y-6">
        {comments.map((comment) => (
          <div key={comment.id} className="border-b border-gray-200 pb-6 last:border-0">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 bg-primary-200 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-primary-700 font-semibold">
                  {comment.user.name.charAt(0)}
                </span>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-gray-900">{comment.user.name}</span>
                  <span className="text-xs text-gray-500">
                    {new Date(comment.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-gray-700">{comment.content}</p>
                {session && (
                  <button
                    onClick={() => setReplyTo(comment.id)}
                    className="text-sm text-primary-600 hover:text-primary-700 mt-2"
                  >
                    Reply
                  </button>
                )}
              </div>
            </div>

            {/* Replies */}
            {comment.replies && comment.replies.length > 0 && (
              <div className="ml-12 space-y-4 mt-4">
                {comment.replies.map((reply: any) => (
                  <div key={reply.id} className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-gray-700 text-sm font-semibold">
                        {reply.user.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-gray-900 text-sm">{reply.user.name}</span>
                        <span className="text-xs text-gray-500">
                          {new Date(reply.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-gray-700 text-sm">{reply.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Reply Form */}
            {replyTo === comment.id && (
              <div className="ml-12 mt-4">
                <textarea
                  placeholder="Write a reply..."
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  rows={2}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 mb-2 text-sm"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAddReply(comment.id)}
                    disabled={loading || !replyContent.trim()}
                    className="px-4 py-1 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition text-sm disabled:opacity-50"
                  >
                    Reply
                  </button>
                  <button
                    onClick={() => {
                      setReplyTo(null)
                      setReplyContent('')
                    }}
                    className="px-4 py-1 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}