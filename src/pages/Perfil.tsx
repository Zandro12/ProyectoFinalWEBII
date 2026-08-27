import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { PoliticalView } from '../models'
import { ViewsService } from '../services/ViewsService'
import { FavoritesService } from '../services/FavoritesService'
import { CacheService } from '../services/CacheService'
import { CACHE_KEYS } from '../services/cacheKeys'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { formatDate } from '../utils/formatDate'
import { Skeleton } from '../components/common/Skeleton'

type Tab = 'datos' | 'publicaciones' | 'favoritos' | 'historial'

interface HistoryEntry {
  id: string
  titulo: string
  categoria: string
  fechaVista: string
}

const TABS: { key: Tab; label: string }[] = [
  { key: 'datos', label: 'Datos' },
  { key: 'publicaciones', label: 'Mis Publicaciones' },
  { key: 'favoritos', label: 'Mis Favoritos' },
  { key: 'historial', label: 'Historial' },
]

const ROLE_LABEL: Record<string, string> = {
  USER: 'Usuario',
  SUPERADMIN: 'Superadmin',
}

function ListRowSkeleton() {
  return (
    <div role="status" aria-label="Cargando" className="flex flex-col gap-3">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
          <Skeleton className="mb-2 h-4 w-2/3" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      ))}
    </div>
  )
}

export function Perfil() {
  const { user, token, logout } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<Tab>('datos')

  const [myViews, setMyViews] = useState<PoliticalView[] | null>(null)
  const [myViewsLoading, setMyViewsLoading] = useState(false)
  const [myViewsError, setMyViewsError] = useState<string | null>(null)

  useEffect(() => {
    if (activeTab !== 'publicaciones' || myViews !== null || !token) return
    let cancelled = false
    setMyViewsLoading(true)
    setMyViewsError(null)

    ViewsService.list({ autor: 'me' }, token)
      .then((result) => {
        if (!cancelled) setMyViews(result.views)
      })
      .catch(() => {
        if (!cancelled) setMyViewsError('No se pudieron cargar tus publicaciones. Intentá de nuevo.')
      })
      .finally(() => {
        if (!cancelled) setMyViewsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [activeTab, myViews, token])

  const [favoriteViews, setFavoriteViews] = useState<PoliticalView[] | null>(null)
  const [favoritesLoading, setFavoritesLoading] = useState(false)
  const [favoritesError, setFavoritesError] = useState<string | null>(null)
  const [removingId, setRemovingId] = useState<string | null>(null)

  useEffect(() => {
    if (activeTab !== 'favoritos' || favoriteViews !== null || !token) return
    let cancelled = false
    setFavoritesLoading(true)
    setFavoritesError(null)

    FavoritesService.listIds(token)
      .then(({ favorites: ids }) => {
        CacheService.write(CACHE_KEYS.FAVORITES, ids)
        return Promise.allSettled(ids.map((id) => ViewsService.getById(id, token)))
      })
      .then((results) => {
        if (cancelled) return
        const views = results
          .filter((r): r is PromiseFulfilledResult<{ view: PoliticalView }> => r.status === 'fulfilled')
          .map((r) => r.value.view)
        setFavoriteViews(views)
      })
      .catch(() => {
        if (!cancelled) setFavoritesError('No se pudieron cargar tus favoritos. Intentá de nuevo.')
      })
      .finally(() => {
        if (!cancelled) setFavoritesLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [activeTab, favoriteViews, token])

  async function handleRemoveFavorite(view: PoliticalView) {
    if (!token || removingId) return
    setRemovingId(view.id)
    try {
      await FavoritesService.remove(view.id, token)
      setFavoriteViews((prev) => {
        const next = (prev ?? []).filter((v) => v.id !== view.id)
        CacheService.write(
          CACHE_KEYS.FAVORITES,
          next.map((v) => v.id),
        )
        return next
      })
      showToast('Se quitó de tus favoritos.', 'success')
    } catch {
      showToast('No se pudo quitar de favoritos. Intentá de nuevo.', 'error')
    } finally {
      setRemovingId(null)
    }
  }

  const [history, setHistory] = useState<HistoryEntry[]>(
    () => CacheService.read<HistoryEntry[]>(CACHE_KEYS.HISTORY) ?? [],
  )

  function handleClearHistory() {
    CacheService.remove(CACHE_KEYS.HISTORY)
    setHistory([])
  }

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Mi perfil</h1>

      <div className="mb-6 flex gap-1 border-b border-gray-200 dark:border-gray-800">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`border-b-2 px-4 py-2 text-sm font-medium transition ${
              activeTab === tab.key
                ? 'border-fuchsia-600 text-fuchsia-600 dark:text-fuchsia-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'datos' && user && (
        <div className="max-w-sm rounded-xl border border-gray-200 p-5 dark:border-gray-800">
          <dl className="flex flex-col gap-3 text-sm">
            <div>
              <dt className="text-gray-500 dark:text-gray-400">Nombre</dt>
              <dd className="font-medium">{user.name}</dd>
            </div>
            <div>
              <dt className="text-gray-500 dark:text-gray-400">Correo</dt>
              <dd className="font-medium">{user.email}</dd>
            </div>
            <div>
              <dt className="text-gray-500 dark:text-gray-400">Rol</dt>
              <dd className="font-medium">{ROLE_LABEL[user.role] ?? user.role}</dd>
            </div>
            <div>
              <dt className="text-gray-500 dark:text-gray-400">Registrado desde</dt>
              <dd className="font-medium">{formatDate(user.createdAt)}</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-5 rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/50"
          >
            Cerrar sesión
          </button>
        </div>
      )}
      {activeTab === 'publicaciones' && (
        <div>
          {myViewsLoading && <ListRowSkeleton />}

          {myViewsError && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400"
            >
              {myViewsError}
            </p>
          )}

          {!myViewsLoading && !myViewsError && myViews && myViews.length === 0 && (
            <p className="text-sm text-gray-500 dark:text-gray-400">Todavía no publicaste nada.</p>
          )}

          {!myViewsLoading && !myViewsError && myViews && myViews.length > 0 && (
            <ul className="flex flex-col gap-3">
              {myViews.map((view) => {
                const title = view.sides.find((s) => s.type === 'SIDE')?.title ?? '(sin título)'
                return (
                  <li
                    key={view.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 p-4 dark:border-gray-800"
                  >
                    <div>
                      <p className="font-medium">{title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {view.category.name} · {formatDate(view.createdAt)}
                      </p>
                      {view.status === 'UNPUBLISHED' && (
                        <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                          Despublicada por moderación
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 gap-3 text-sm">
                      <Link
                        to={`/views/${view.id}`}
                        className="font-medium text-fuchsia-600 hover:underline dark:text-fuchsia-400"
                      >
                        Ver detalle
                      </Link>
                      <Link
                        to={`/views/${view.id}/edit`}
                        className="font-medium text-fuchsia-600 hover:underline dark:text-fuchsia-400"
                      >
                        Editar
                      </Link>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
      {activeTab === 'favoritos' && (
        <div>
          {favoritesLoading && <ListRowSkeleton />}

          {favoritesError && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400"
            >
              {favoritesError}
            </p>
          )}

          {!favoritesLoading && favoriteViews && favoriteViews.length === 0 && (
            <p className="text-sm text-gray-500 dark:text-gray-400">Todavía no tenés publicaciones favoritas.</p>
          )}

          {!favoritesLoading && favoriteViews && favoriteViews.length > 0 && (
            <ul className="flex flex-col gap-3">
              {favoriteViews.map((view) => {
                const title = view.sides.find((s) => s.type === 'SIDE')?.title ?? '(sin título)'
                return (
                  <li
                    key={view.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 p-4 dark:border-gray-800"
                  >
                    <Link to={`/views/${view.id}`} className="min-w-0">
                      <p className="truncate font-medium hover:underline">{title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {view.category.name} · por {view.author.name}
                      </p>
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleRemoveFavorite(view)}
                      disabled={removingId === view.id}
                      aria-label={`Quitar "${title}" de favoritos`}
                      className="shrink-0 text-sm font-medium text-fuchsia-600 hover:underline disabled:opacity-50 dark:text-fuchsia-400"
                    >
                      {removingId === view.id ? 'Quitando…' : '♥ Quitar de favoritos'}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
      {activeTab === 'historial' && (
        <div>
          {history.length === 0 && (
            <p className="text-sm text-gray-500 dark:text-gray-400">Todavía no visitaste ninguna publicación.</p>
          )}

          {history.length > 0 && (
            <>
              <button
                type="button"
                onClick={handleClearHistory}
                className="mb-4 text-sm font-medium text-red-600 hover:underline dark:text-red-400"
              >
                Limpiar historial
              </button>

              <ul className="flex flex-col gap-3">
                {history.map((entry) => (
                  <li
                    key={`${entry.id}-${entry.fechaVista}`}
                    className="rounded-xl border border-gray-200 p-4 dark:border-gray-800"
                  >
                    <Link to={`/views/${entry.id}`} className="font-medium hover:underline">
                      {entry.titulo}
                    </Link>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {entry.categoria} · visto el {formatDate(entry.fechaVista)}
                    </p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  )
}
