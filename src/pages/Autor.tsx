import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import type { Author, PoliticalView } from '../models'
import { AuthorsService } from '../services/AuthorsService'
import { ViewsService } from '../services/ViewsService'
import { ApiClientError } from '../services/ApiClientError'
import { useAuth } from '../hooks/useAuth'
import { formatDate } from '../utils/formatDate'
import { ViewCard } from '../components/cards/ViewCard'
import { ViewCardSkeletonGrid } from '../components/common/ViewCardSkeletonGrid'
import { Skeleton } from '../components/common/Skeleton'

export function Autor() {
  const { id } = useParams<{ id: string }>()
  const { token } = useAuth()

  const [author, setAuthor] = useState<Author | null>(null)
  const [views, setViews] = useState<PoliticalView[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    setLoading(true)
    setError(null)

    Promise.all([AuthorsService.getById(id), ViewsService.list({ autorId: id }, token)])
      .then(([authorResult, viewsResult]) => {
        if (cancelled) return
        setAuthor(authorResult.author)
        setViews(viewsResult.views)
      })
      .catch((err) => {
        if (cancelled) return
        if (err instanceof ApiClientError && err.status === 404) {
          setError('Este autor no existe o fue eliminado.')
        } else {
          setError('No se pudo cargar este perfil de autor. Intentá de nuevo.')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [id, token])

  if (loading) {
    return (
      <div role="status" aria-label="Cargando perfil de autor">
        <Skeleton className="mb-1 h-8 w-48" />
        <Skeleton className="mb-6 h-4 w-64" />
        <ViewCardSkeletonGrid />
      </div>
    )
  }

  if (error || !author) {
    return (
      <p
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400"
      >
        {error ?? 'No se pudo cargar este perfil de autor.'}
      </p>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">{author.name}</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          En la plataforma desde {formatDate(author.createdAt)} · {author.publishedViewsCount}{' '}
          {author.publishedViewsCount === 1 ? 'publicación' : 'publicaciones'}
        </p>
      </div>

      {views.length === 0 && (
        <p className="text-sm text-gray-500 dark:text-gray-400">Este autor todavía no tiene publicaciones.</p>
      )}

      {views.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {views.map((view) => (
            <ViewCard key={view.id} view={view} />
          ))}
        </div>
      )}
    </div>
  )
}
