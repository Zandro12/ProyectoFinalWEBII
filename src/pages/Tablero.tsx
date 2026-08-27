import { useEffect, useState } from 'react'
import type { ListViewsResponse, ViewSort } from '../models'
import { ViewsService } from '../services/ViewsService'
import { CacheService } from '../services/CacheService'
import { CACHE_KEYS } from '../services/cacheKeys'
import { useAuth } from '../hooks/useAuth'
import { useCategories } from '../hooks/useCategories'
import { ViewCard } from '../components/cards/ViewCard'
import { ViewCardSkeletonGrid } from '../components/common/ViewCardSkeletonGrid'

interface Filters {
  category: string
  sort: ViewSort
  hashtag: string
}

const DEFAULT_FILTERS: Filters = { category: '', sort: 'recent', hashtag: '' }
const PAGE_SIZE = 12
const HASHTAG_DEBOUNCE_MS = 300

export function Tablero() {
  const { token } = useAuth()
  const categories = useCategories()
  const [filters, setFilters] = useState<Filters>(
    () => ({ ...DEFAULT_FILTERS, ...CacheService.read<Filters>(CACHE_KEYS.FILTERS) }),
  )
  const [hashtagInput, setHashtagInput] = useState(filters.hashtag)
  const [page, setPage] = useState(1)
  const [data, setData] = useState<ListViewsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Debounce del texto de hashtag antes de que pase a ser un filtro real
  // (y de ahi se persista y dispare la llamada al API).
  useEffect(() => {
    const timer = setTimeout(() => {
      updateFilters({ hashtag: hashtagInput.trim() })
    }, HASHTAG_DEBOUNCE_MS)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hashtagInput])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    ViewsService.list(
      {
        category: filters.category || undefined,
        hashtag: filters.hashtag || undefined,
        sort: filters.sort,
        page,
        limit: PAGE_SIZE,
      },
      token,
    )
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch(() => {
        if (!cancelled) setError('No se pudieron cargar las publicaciones. Intentá de nuevo.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [filters, page, token])

  function updateFilters(next: Partial<Filters>) {
    setFilters((current) => {
      const merged = { ...current, ...next }
      CacheService.write(CACHE_KEYS.FILTERS, merged)
      return merged
    })
    setPage(1)
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Tablero</h1>

      <div className="mb-6 flex flex-wrap gap-3">
        <select
          aria-label="Filtrar por categoría"
          value={filters.category}
          onChange={(e) => updateFilters({ category: e.target.value })}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        >
          <option value="">Todas las categorías</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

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
          value={filters.sort}
          onChange={(e) => updateFilters({ sort: e.target.value as ViewSort })}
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
          Todavía no hay publicaciones para estos filtros.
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
