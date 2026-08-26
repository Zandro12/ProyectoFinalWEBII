import { useState, type FormEvent } from 'react'

interface CommentFormProps {
  onSubmit: (input: { title?: string; content: string }) => Promise<void>
  showTitle?: boolean
  placeholder?: string
  submitLabel?: string
  compact?: boolean
}

export function CommentForm({
  onSubmit,
  showTitle = false,
  placeholder = 'Escribí un comentario…',
  submitLabel = 'Comentar',
  compact = false,
}: CommentFormProps) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (submitting || !content.trim()) return

    setSubmitting(true)
    setError(null)
    try {
      await onSubmit({ title: showTitle && title.trim() ? title.trim() : undefined, content: content.trim() })
      setTitle('')
      setContent('')
    } catch {
      setError('No se pudo publicar. Intentá de nuevo.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      {showTitle && (
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Título del hilo (opcional)"
          className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        />
      )}
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={placeholder}
        rows={compact ? 2 : 3}
        required
        className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
      />
      {error && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      <div>
        <button
          type="submit"
          disabled={submitting || !content.trim()}
          className="rounded-lg bg-gray-900 px-3 py-1.5 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-100 dark:text-gray-900"
        >
          {submitting ? 'Publicando…' : submitLabel}
        </button>
      </div>
    </form>
  )
}
