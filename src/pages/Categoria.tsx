import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { Category, ListViewsResponse, ViewSort } from '../models'
import { CategoriesService } from '../services/CategoriesService'
import { ViewsService } from '../services/ViewsService'
import { useAuth } from '../hooks/useAuth'
import { ViewCard } from '../components/cards/ViewCard'
import { ViewCardSkeletonGrid } from '../components/common/ViewCardSkeletonGrid'
import { Skeleton } from '../components/common/Skeleton'

const PAGE_SIZE = 12

export function Categoria() {
  const { id } = useParams<{ id: string }>()
  const { token } = useAuth()

  const [category, setCategory] = useState<Category | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [data, setData] = useState<ListViewsResponse | null>(null)
  const [sort, setSort] = useState<ViewSort>('recent')
  const [hashtagInput, setHashtagInput] = useState('')
  const [hashtag, setHashtag] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    let cancelled = false

    CategoriesService.getById(id)
      .then((result) => {
        if (!cancelled) setCategory(result.category)
      })
      .catch(() => {
        if (!cancelled) setNotFound(true)
      })

    return () => {
      cancelled = true
    }
  }, [id])

  useEffect(() => {
    const timer = setTimeout(() => {
      setHashtag(hashtagInput.trim())
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [hashtagInput])

  useEffect(() => {
    if (!id) return
    let cancelled = false
    setLoading(true)
    setError(null)

    ViewsService.list({ category: id, sort, hashtag: hashtag || undefined, page, limit: PAGE_SIZE }, token)
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch(() => {
        if (!cancelled) setError('No se pudieron cargar las publicaciones de esta categoría.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [id, sort, hashtag, page, token])

  function updateSort(next: ViewSort) {
    setSort(next)
    setPage(1)
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1

  if (notFound) {
    return (
      <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400">
        Esta categoría no existe.
      </p>
    )
  }

  if (!category) {
    return (
      <div role="status" aria-label="Cargando categoría">
        <Skeleton className="mb-4 h-4 w-40" />
        <Skeleton className="mb-1 h-8 w-56" />
        <Skeleton className="mb-6 h-4 w-64" />
        <ViewCardSkeletonGrid />
      </div>
    )
  }

  return (
    <div>
      <nav aria-label="Migas de pan" className="mb-4 text-sm text-gray-500 dark:text-gray-400">
        <Link to="/" className="hover:underline">
          Inicio
        </Link>{' '}
        › {category.name}
      </nav>

      <h1 className="mb-1 text-2xl font-semibold">{category.name}</h1>
      <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
        {data?.total ?? 0} {(data?.total ?? 0) === 1 ? 'publicación' : 'publicaciones'} en esta categoría
      </p>

      <div className="mb-6 flex flex-wrap gap-3">
        <input
          type="text"
          aria-label="Filtrar por hashtag"
          placeholder="Filtrar por hashtag…"
          value={hashtagInput}
          onChange={(e) => setHashtagInput(e.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        />

        <select
          aria-label="Ordenar por"
          value={sort}
          onChange={(e) => updateSort(e.target.value as ViewSort)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        >
          <option value="recent">Más recientes</option>
          <option value="likes">Más likes</option>
          <option value="dislikes">Más dislikes</option>
        </select>
      </div>

      {loading && <ViewCardSkeletonGrid />}

      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400">
          {error}
        </p>
      )}

      {!loading && !error && data && data.views.length === 0 && (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Todavía no hay publicaciones en esta categoría.
        </p>
      )}

      {!loading && !error && data && data.views.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {data.views.map((view) => (
              <ViewCard key={view.id} view={view} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-4 text-sm">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="rounded-lg border border-gray-300 px-3 py-1.5 disabled:opacity-40 dark:border-gray-700"
              >
                Anterior
              </button>
              <span>
                Página {page} de {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="rounded-lg border border-gray-300 px-3 py-1.5 disabled:opacity-40 dark:border-gray-700"
              >
                Siguiente
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
