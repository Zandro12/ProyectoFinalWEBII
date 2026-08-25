import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import type { PoliticalView } from '../models'
import { ViewsService } from '../services/ViewsService'
import { CacheService } from '../services/CacheService'
import { CACHE_KEYS } from '../services/cacheKeys'
import { useAuth } from '../hooks/useAuth'
import { useFavorite } from '../hooks/useFavorite'
import { SidePanel } from '../components/cards/SidePanel'
import { formatDate } from '../utils/formatDate'

interface HistoryEntry {
  id: string
  titulo: string
  categoria: string
  fechaVista: string
}

const HISTORY_LIMIT = 20

function addToHistory(entry: HistoryEntry) {
  const current = CacheService.read<HistoryEntry[]>(CACHE_KEYS.HISTORY) ?? []
  const withoutDuplicate = current.filter((item) => item.id !== entry.id)
  const next = [entry, ...withoutDuplicate].slice(0, HISTORY_LIMIT)
  CacheService.write(CACHE_KEYS.HISTORY, next)
}

export function Detalle() {
  const { id } = useParams<{ id: string }>()
  const { token, user, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [view, setView] = useState<PoliticalView | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reactingSide, setReactingSide] = useState<'a' | 'b' | null>(null)
  const { isFavorite, toggle: toggleFavorite, submitting: favoriteSubmitting, canFavorite } = useFavorite(
    view?.id ?? '',
    view?.isFavorite ?? false,
  )

  useEffect(() => {
    if (!id) return
    let cancelled = false
    setLoading(true)
    setError(null)

    ViewsService.getById(id, token)
      .then(({ view: loaded }) => {
        if (cancelled) return
        setView(loaded)
        addToHistory({
          id: loaded.id,
          titulo: loaded.sides.find((s) => s.type === 'SIDE')?.title ?? loaded.id,
          categoria: loaded.category.name,
          fechaVista: new Date().toISOString(),
        })
      })
      .catch(() => {
        if (!cancelled) setError('No se pudo cargar esta publicación.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [id, token])

  async function handleReact(sideKey: 'a' | 'b', type: 'like' | 'dislike') {
    if (!view || reactingSide) return

    if (!isAuthenticated || !token) {
      navigate('/login', { state: { from: `/views/${view.id}` } })
      return
    }

    setReactingSide(sideKey)
    try {
      const result = await ViewsService.react(view.id, sideKey, type, token)
      setView((prev) => {
        if (!prev) return prev
        const targetType = sideKey === 'a' ? 'SIDE' : 'COUNTERPART'
        return {
          ...prev,
          sides: prev.sides.map((s) => (s.type === targetType ? { ...s, ...result } : s)),
        }
      })
    } catch {
      setError('No se pudo registrar tu reacción. Intentá de nuevo.')
    } finally {
      setReactingSide(null)
    }
  }

  if (loading) {
    return <p className="text-sm text-gray-500 dark:text-gray-400">Cargando publicación…</p>
  }

  if (error || !view) {
    return (
      <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400">
        {error ?? 'Publicación no encontrada.'}
      </p>
    )
  }

  const side = view.sides.find((s) => s.type === 'SIDE')
  const counterpart = view.sides.find((s) => s.type === 'COUNTERPART')

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-2">
        <Link to="/" className="inline-block text-sm text-fuchsia-600 hover:underline dark:text-fuchsia-400">
          ← Volver al tablero
        </Link>

        <div className="flex items-center gap-3">
          {canFavorite && (
            <button
              type="button"
              onClick={toggleFavorite}
              disabled={favoriteSubmitting}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
              className="text-lg leading-none disabled:opacity-50"
            >
              <span aria-hidden="true">{isFavorite ? '❤️' : '🤍'}</span>
            </button>
          )}
          {user?.id === view.authorId && (
            <Link
              to={`/views/${view.id}/edit`}
              className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm dark:border-gray-700"
            >
              Editar
            </Link>
          )}
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-fuchsia-100 px-2.5 py-1 font-medium text-fuchsia-700 dark:bg-fuchsia-950 dark:text-fuchsia-300">
          {view.category.name}
        </span>
        <span className="text-gray-500 dark:text-gray-400">
          por{' '}
          <Link to={`/authors/${view.author.id}`} className="font-medium hover:underline">
            {view.author.name}
          </Link>{' '}
          · {formatDate(view.createdAt)}
        </span>
      </div>

      {view.hashtags.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2 text-xs text-gray-500 dark:text-gray-400">
          {view.hashtags.map((hashtag) => (
            <span key={hashtag.id}>#{hashtag.name}</span>
          ))}
        </div>
      )}

      {!isAuthenticated && (
        <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300">
          Necesitás{' '}
          <Link to="/login" state={{ from: `/views/${view.id}` }} className="font-medium underline">
            iniciar sesión
          </Link>{' '}
          para reaccionar (<span aria-hidden="true">👍/👎</span>) a esta publicación.
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {side && (
          <SidePanel
            side={side}
            label="Postura"
            accent="fuchsia"
            canReact={isAuthenticated}
            submitting={reactingSide === 'a'}
            onReact={(type) => handleReact('a', type)}
          />
        )}
        {counterpart && (
          <SidePanel
            side={counterpart}
            label="Contrapostura"
            accent="indigo"
            canReact={isAuthenticated}
            submitting={reactingSide === 'b'}
            onReact={(type) => handleReact('b', type)}
          />
        )}
      </div>
    </div>
  )
}
