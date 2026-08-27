import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import type { PoliticalView, Thread } from '../models'
import { ViewsService } from '../services/ViewsService'
import { ThreadsService } from '../services/ThreadsService'
import { AdminViewsService } from '../services/AdminViewsService'
import { ApiClientError } from '../services/ApiClientError'
import { CacheService } from '../services/CacheService'
import { CACHE_KEYS } from '../services/cacheKeys'
import { useAuth } from '../hooks/useAuth'
import { useFavorite } from '../hooks/useFavorite'
import { useToast } from '../hooks/useToast'
import { SidePanel } from '../components/cards/SidePanel'
import { ShareButton } from '../components/common/ShareButton'
import { CommentThread } from '../components/cards/CommentThread'
import { CommentForm } from '../components/forms/CommentForm'
import { Skeleton } from '../components/common/Skeleton'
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
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [view, setView] = useState<PoliticalView | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reactingSide, setReactingSide] = useState<'a' | 'b' | null>(null)
  const { isFavorite, toggle: toggleFavorite, submitting: favoriteSubmitting, canFavorite } = useFavorite(
    view?.id ?? '',
    view?.isFavorite ?? false,
  )

  const [threads, setThreads] = useState<Thread[]>([])
  const [threadsLoading, setThreadsLoading] = useState(true)
  const [threadsError, setThreadsError] = useState<string | null>(null)
  const [unpublishing, setUnpublishing] = useState(false)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    setLoading(true)
    setLoadError(null)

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
        if (!cancelled) setLoadError('No se pudo cargar esta publicación.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [id, token])

  function refreshThreads() {
    if (!id) return
    setThreadsLoading(true)
    setThreadsError(null)
    ThreadsService.list(id)
      .then(({ threads: loaded }) => setThreads(loaded))
      .catch(() => setThreadsError('No se pudieron cargar los comentarios.'))
      .finally(() => setThreadsLoading(false))
  }

  useEffect(() => {
    refreshThreads()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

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
    } catch (err) {
      showToast(
        err instanceof ApiClientError ? err.message : 'No se pudo registrar tu reacción. Intentá de nuevo.',
        'error',
      )
    } finally {
      setReactingSide(null)
    }
  }

  async function handleUnpublish() {
    if (!view || !token || unpublishing) return
    if (!window.confirm('¿Despublicar esta publicación? Dejará de ser visible en el tablero.')) return

    setUnpublishing(true)
    try {
      const { view: result } = await AdminViewsService.unpublish(view.id, token)
      setView((prev) => (prev ? { ...prev, status: result.status } : prev))
      showToast('Publicación despublicada.', 'success')
    } catch (err) {
      showToast(
        err instanceof ApiClientError ? err.message : 'No se pudo despublicar. Intentá de nuevo.',
        'error',
      )
    } finally {
      setUnpublishing(false)
    }
  }

  async function handleNewThread(input: { title?: string; content: string }) {
    if (!view || !token) return
    await ThreadsService.create(view.id, { title: input.title, content: input.content }, token)
    refreshThreads()
  }

  async function handleNewComment(threadId: string, content: string) {
    if (!view || !token) return
    await ThreadsService.createComment(view.id, threadId, { content }, token)
    refreshThreads()
  }

  async function handleReply(threadId: string, commentId: string, content: string) {
    if (!view || !token) return
    await ThreadsService.createComment(view.id, threadId, { content, parentId: commentId }, token)
    refreshThreads()
  }

  if (loading) {
    return (
      <div role="status" aria-label="Cargando publicación">
        <Skeleton className="mb-4 h-4 w-32" />
        <Skeleton className="mb-4 h-6 w-24 rounded-full" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">
              <Skeleton className="mb-2 h-3 w-20" />
              <Skeleton className="mb-3 h-5 w-4/5" />
              <Skeleton className="mb-1 h-4 w-full" />
              <Skeleton className="mb-4 h-4 w-2/3" />
              <Skeleton className="h-8 w-32 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (loadError || !view) {
    return (
      <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400">
        {loadError ?? 'Publicación no encontrada.'}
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
          <ShareButton viewId={view.id} title={side?.title ?? 'LasDosCaras'} className="text-lg leading-none" />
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
          {user?.role === 'SUPERADMIN' && view.status === 'PUBLISHED' && (
            <button
              type="button"
              onClick={handleUnpublish}
              disabled={unpublishing}
              className="rounded-lg border border-red-300 px-3 py-1.5 text-sm text-red-600 disabled:opacity-50 dark:border-red-900 dark:text-red-400"
            >
              {unpublishing ? 'Despublicando…' : 'Despublicar'}
            </button>
          )}
        </div>
      </div>

      {view.status === 'UNPUBLISHED' && (
        <p role="status" className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300">
          Esta publicación está despublicada — no aparece en el tablero público.
        </p>
      )}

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
          para reaccionar (<span aria-hidden="true">👍/👎</span>) y comentar en esta publicación.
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

      <div className="mt-8">
        <h2 className="mb-3 text-lg font-semibold">Comentarios</h2>

        {isAuthenticated && (
          <>
            <p className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-800 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300">
              Los comentarios pueden ser revisados por un sistema de moderación automática antes o después
              de publicarse.
            </p>

            <div className="mb-4 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900/60">
              <h3 className="mb-2 text-sm font-medium">Iniciar un nuevo hilo</h3>
              <CommentForm
                showTitle
                placeholder="¿Qué querés discutir sobre esta publicación?"
                submitLabel="Publicar hilo"
                onSubmit={handleNewThread}
              />
            </div>
          </>
        )}

        {threadsLoading && (
          <p className="text-sm text-gray-500 dark:text-gray-400">Cargando comentarios…</p>
        )}

        {threadsError && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {threadsError}
          </p>
        )}

        {!threadsLoading && !threadsError && threads.length === 0 && (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Todavía no hay comentarios. Sé el primero en abrir un hilo.
          </p>
        )}

        <div className="flex flex-col gap-4">
          {threads.map((thread) => (
            <CommentThread
              key={thread.id}
              thread={thread}
              canComment={isAuthenticated}
              onNewComment={(content) => handleNewComment(thread.id, content)}
              onReply={(commentId, content) => handleReply(thread.id, commentId, content)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
