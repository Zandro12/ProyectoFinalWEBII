import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { Category, ListViewsResponse } from '../models'
import { CategoriesService } from '../services/CategoriesService'
import { ViewsService } from '../services/ViewsService'
import { useAuth } from '../hooks/useAuth'
import { ViewCard } from '../components/cards/ViewCard'

export function Categoria() {
  const { id } = useParams<{ id: string }>()
  const { token } = useAuth()

  const [category, setCategory] = useState<Category | null>(null)
  const [data, setData] = useState<ListViewsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    setLoading(true)
    setError(null)

    Promise.all([CategoriesService.getById(id), ViewsService.list({ category: id }, token)])
      .then(([categoryResult, viewsResult]) => {
        if (cancelled) return
        setCategory(categoryResult.category)
        setData(viewsResult)
      })
      .catch(() => {
        if (!cancelled) setError('No se pudo cargar esta categoría.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [id, token])

  if (loading) {
    return <p className="text-sm text-gray-500 dark:text-gray-400">Cargando categoría…</p>
  }

  if (error || !category) {
    return (
      <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400">
        {error ?? 'Esta categoría no existe.'}
      </p>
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
      <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
        {data?.total ?? 0} publicaciones en esta categoría
      </p>

      {data && data.views.length === 0 && (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Todavía no hay publicaciones en esta categoría.
        </p>
      )}

      {data && data.views.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {data.views.map((view) => (
            <ViewCard key={view.id} view={view} />
          ))}
        </div>
      )}
    </div>
  )
}
