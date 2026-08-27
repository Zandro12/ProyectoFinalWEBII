import { useState } from 'react'
import type { Comment, CommentReply, Thread } from '../../models'
import { formatDate } from '../../utils/formatDate'
import { CommentForm } from '../forms/CommentForm'

interface CommentThreadProps {
  thread: Thread
  canComment: boolean
  onReply: (commentId: string, content: string) => Promise<void>
  onNewComment: (content: string) => Promise<void>
}

function CommentEntry({ comment }: { comment: CommentReply }) {
  return (
    <div className="min-w-0 border-l-2 border-gray-200 pl-3 dark:border-gray-700">
      <div className="flex items-baseline gap-2 text-xs text-gray-500 dark:text-gray-400">
        <span className="font-medium text-gray-700 dark:text-gray-300">{comment.user.name}</span>
        <span>{formatDate(comment.createdAt)}</span>
      </div>
      <p className="mt-1 [overflow-wrap:anywhere] text-sm whitespace-pre-wrap">{comment.content}</p>
    </div>
  )
}

export function CommentThread({ thread, canComment, onReply, onNewComment }: CommentThreadProps) {
  const [replyingTo, setReplyingTo] = useState<string | null>(null)

  return (
    <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900/60">
      {thread.title && <h3 className="mb-3 [overflow-wrap:anywhere] font-medium">{thread.title}</h3>}

      <div className="flex flex-col gap-4">
        {thread.comments.map((comment: Comment) => (
          <div key={comment.id} className="flex flex-col gap-3">
            <CommentEntry comment={{ ...comment, parentId: comment.parentId ?? '' }} />

            {comment.replies.length > 0 && (
              <div className="ml-4 flex flex-col gap-3">
                {comment.replies.map((reply) => (
                  <CommentEntry key={reply.id} comment={reply} />
                ))}
              </div>
            )}

            {canComment && (
              <div className="ml-4">
                {replyingTo === comment.id ? (
                  <CommentForm
                    compact
                    placeholder="Escribí tu respuesta…"
                    submitLabel="Responder"
                    onSubmit={async ({ content }) => {
                      await onReply(comment.id, content)
                      setReplyingTo(null)
                    }}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setReplyingTo(comment.id)}
                    className="text-xs text-fuchsia-600 hover:underline dark:text-fuchsia-400"
                  >
                    Responder
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {canComment && (
        <div className="mt-4 border-t border-gray-200 pt-3 dark:border-gray-800">
          <CommentForm
            compact
            placeholder="Agregar un comentario a este hilo…"
            submitLabel="Comentar"
            onSubmit={async ({ content }) => onNewComment(content)}
          />
        </div>
      )}
    </div>
  )
}
