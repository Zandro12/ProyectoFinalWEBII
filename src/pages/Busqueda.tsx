import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import type { SearchResponse } from '../models'
import { ViewsService } from '../services/ViewsService'
import { useAuth } from '../hooks/useAuth'
import { formatDate } from '../utils/formatDate'
import { Skeleton } from '../components/common/Skeleton'

function highlight(text: string | undefined, term: string) {
  if (!text) return null
  if (!term) return text
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'))
  return parts.map((part, index) =>
    part.toLowerCase() === term.toLowerCase() ? (
      <mark key={index} className="bg-yellow-200 dark:bg-yellow-900/60 dark:text-yellow-100">
        {part}
      </mark>
    ) : (
      part
    ),
  )
}

export function Busqueda() {
  const [searchParams] = useSearchParams()
  const q = searchParams.get('q') ?? ''
  const { token } = useAuth()
  const navigate = useNavigate()

  const [inputValue, setInputValue] = useState(q)
  const [data, setData] = useState<SearchResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setInputValue(q)
  }, [q])

  useEffect(() => {
    if (!q) {
      setData(null)
      return
    }
    let cancelled = false
    setLoading(true)
    setError(null)

    ViewsService.search(q, token)
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch(() => {
        if (!cancelled) setError('No se pudo completar la búsqueda. Intentá de nuevo.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [q, token])

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = inputValue.trim()
    if (!trimmed) return
    navigate(`/search?q=${encodeURIComponent(trimmed)}`)
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="mb-6 flex gap-2">
        <input
          type="search"
          aria-label="Buscar publicaciones"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Buscar publicaciones…"
          className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        />
        <button
          type="submit"
          className="rounded-lg bg-black px-4 py-2 text-sm text-white dark:bg-white dark:text-black"
        >
          Buscar
        </button>
      </form>

      {!q && (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Escribí un término para buscar publicaciones.
        </p>
      )}

      {q && (
        <>
          <h1 className="mb-1 text-xl font-semibold">Resultados para: "{q}"</h1>
          <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
            {data?.views.length ?? 0} resultado{data?.views.length === 1 ? '' : 's'}
          </p>

          {loading && (
            <div role="status" aria-label="Buscando" className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <Skeleton className="h-5 w-20 rounded-full" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ))}
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400">
              {error}
            </p>
          )}

          {!loading && !error && data && data.views.length === 0 && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No se encontraron publicaciones para "{q}". Probá con otros términos.
            </p>
          )}

          {!loading && !error && data && data.views.length > 0 && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {data.views.map((view) => {
                const side = view.sides.find((s) => s.type === 'SIDE')
                return (
                  <Link
                    key={view.id}
                    to={`/views/${view.id}`}
                    className="block rounded-xl border border-gray-200 bg-white p-4 transition hover:border-fuchsia-300 hover:shadow-sm dark:border-gray-800 dark:bg-gray-900/60 dark:hover:border-fuchsia-800"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                      <span className="rounded-full bg-fuchsia-100 px-2.5 py-1 font-medium text-fuchsia-700 dark:bg-fuchsia-950 dark:text-fuchsia-300">
                        {view.category.name}
                      </span>
                      <span className="text-gray-500 dark:text-gray-400">{formatDate(view.createdAt)}</span>
                    </div>
                    {side && <p className="font-medium">{highlight(side.title, q)}</p>}
                  </Link>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}
