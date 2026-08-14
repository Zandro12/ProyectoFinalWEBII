import { useEffect, useState } from 'react'
import type { Category } from '../../models'
import { AdminCategoriesService } from '../../services/AdminCategoriesService'
import { useAuth } from '../../hooks/useAuth'

export function CategoriesPanel() {
  const { token } = useAuth()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!token) return
    let cancelled = false
    setLoading(true)
    setError(null)

    AdminCategoriesService.list(token)
      .then(({ categories }) => {
        if (!cancelled) setCategories(categories)
      })
      .catch(() => {
        if (!cancelled) setError('No se pudieron cargar las categorías. Intentá de nuevo.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [token])

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Gestión de categorías</h1>

      {loading && <p className="text-sm text-gray-500 dark:text-gray-400">Cargando categorías…</p>}

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400"
        >
          {error}
        </p>
      )}

      {!loading && !error && categories.length === 0 && (
        <p className="text-sm text-gray-500 dark:text-gray-400">Todavía no hay categorías.</p>
      )}

      {!loading && !error && categories.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-900 dark:text-gray-400">
              <tr>
                <th className="px-4 py-3">Nombre</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {categories.map((category) => (
                <tr key={category.id}>
                  <td className="px-4 py-3">{category.name}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        category.deletedAt
                          ? 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-400'
                          : 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-400'
                      }`}
                    >
                      {category.deletedAt ? 'Inactiva' : 'Activa'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
