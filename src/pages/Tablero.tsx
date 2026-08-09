import { useEffect, useState } from 'react'
import type { Category, ListViewsResponse, ViewSort } from '../models'
import { CategoriesService } from '../services/CategoriesService'
import { ViewsService } from '../services/ViewsService'
import { CacheService } from '../services/CacheService'
import { CACHE_KEYS, CACHE_TTL } from '../services/cacheKeys'
import { useAuth } from '../hooks/useAuth'
import { ViewCard } from '../components/cards/ViewCard'

interface Filters {
  category: string
  sort: ViewSort
}

const DEFAULT_FILTERS: Filters = { category: '', sort: 'recent' }
const PAGE_SIZE = 12

async function loadCategories(): Promise<Category[]> {
  const cached = CacheService.read<Category[]>(CACHE_KEYS.CATEGORIES)
  if (cached) return cached

  const { categories } = await CategoriesService.list()
  CacheService.write(CACHE_KEYS.CATEGORIES, categories, CACHE_TTL.CATEGORIES)
  return categories
}

export function Tablero() {
  const { token } = useAuth()
  const [categories, setCategories] = useState<Category[]>([])
  const [filters, setFilters] = useState<Filters>(
    () => CacheService.read<Filters>(CACHE_KEYS.FILTERS) ?? DEFAULT_FILTERS,
  )
  const [page, setPage] = useState(1)
  const [data, setData] = useState<ListViewsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadCategories()
      .then(setCategories)
      .catch(() => setCategories([]))
  }, [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    ViewsService.list(
      {
        category: filters.category || undefined,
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
    const merged = { ...filters, ...next }
    setFilters(merged)
    setPage(1)
    CacheService.write(CACHE_KEYS.FILTERS, merged)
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

      {loading && <p className="text-sm text-gray-500 dark:text-gray-400">Cargando publicaciones…</p>}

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
