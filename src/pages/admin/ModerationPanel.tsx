import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { ListAdminViewsResponse, PoliticalView, ViewStatus } from '../../models'
import { AdminViewsService } from '../../services/AdminViewsService'
import { useAuth } from '../../hooks/useAuth'
import { formatDate } from '../../utils/formatDate'

const PAGE_SIZE = 10

const STATUS_LABEL: Record<ViewStatus, string> = {
  PUBLISHED: 'Publicada',
  UNPUBLISHED: 'Despublicada',
}

const STATUS_BADGE: Record<ViewStatus, string> = {
  PUBLISHED: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-400',
  UNPUBLISHED: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-400',
}

type StatusFilter = 'ALL' | ViewStatus

export function ModerationPanel() {
  const { token } = useAuth()
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<ListAdminViewsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [confirmTarget, setConfirmTarget] = useState<PoliticalView | null>(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!successMessage) return
    const timer = setTimeout(() => setSuccessMessage(null), 3000)
    return () => clearTimeout(timer)
  }, [successMessage])

  useEffect(() => {
    if (!token) return
    let cancelled = false
    setLoading(true)
    setError(null)

    AdminViewsService.list(
      { status: statusFilter === 'ALL' ? undefined : statusFilter, page, limit: PAGE_SIZE },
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
  }, [token, statusFilter, page])

  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1

  function closeConfirm() {
    setConfirmTarget(null)
    setActionError(null)
  }

  async function handleConfirm() {
    if (!confirmTarget || !token) return
    setActionLoading(true)
    setActionError(null)
    try {
      const { view: updated } =
        confirmTarget.status === 'PUBLISHED'
          ? await AdminViewsService.unpublish(confirmTarget.id, token)
          : await AdminViewsService.publish(confirmTarget.id, token)

      setData((prev) =>
        prev
          ? { ...prev, views: prev.views.map((v) => (v.id === updated.id ? { ...v, status: updated.status } : v)) }
          : prev,
      )
      setSuccessMessage(
        updated.status === 'UNPUBLISHED' ? 'Publicación despublicada.' : 'Publicación republicada.',
      )
      setConfirmTarget(null)
    } catch {
      setActionError('No se pudo completar la acción. Intentá de nuevo.')
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Moderación de contenido</h1>

      {successMessage && (
        <p
          role="status"
          className="mb-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/50 dark:text-green-400"
        >
          {successMessage}
        </p>
      )}

      <select
        aria-label="Filtrar por estado"
        value={statusFilter}
        onChange={(e) => {
          setStatusFilter(e.target.value as StatusFilter)
          setPage(1)
        }}
        className="mb-6 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
      >
        <option value="ALL">Todas</option>
        <option value="PUBLISHED">Publicadas</option>
        <option value="UNPUBLISHED">Despublicadas</option>
      </select>

      {loading && <p className="text-sm text-gray-500 dark:text-gray-400">Cargando publicaciones…</p>}

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400"
        >
          {error}
        </p>
      )}

      {!loading && !error && data && data.views.length === 0 && (
        <p className="text-sm text-gray-500 dark:text-gray-400">No hay publicaciones para este filtro.</p>
      )}

      {!loading && !error && data && data.views.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-900 dark:text-gray-400">
                <tr>
                  <th className="px-4 py-3">Título</th>
                  <th className="px-4 py-3">Autor</th>
                  <th className="px-4 py-3">Categoría</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3">Likes / Dislikes</th>
                  <th className="px-4 py-3">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {data.views.map((view) => {
                  const title = view.sides.find((s) => s.type === 'SIDE')?.title ?? '(sin título)'
                  return (
                    <tr key={view.id}>
                      <td className="px-4 py-3">{title}</td>
                      <td className="px-4 py-3">{view.author.name}</td>
                      <td className="px-4 py-3">{view.category.name}</td>
                      <td className="px-4 py-3">{formatDate(view.createdAt)}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[view.status]}`}>
                          {STATUS_LABEL[view.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        👍 {view.totalLikes} · 👎 {view.totalDislikes}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-3">
                          <Link
                            to={`/views/${view.id}`}
                            className="text-sm font-medium text-fuchsia-600 hover:underline dark:text-fuchsia-400"
                          >
                            Ver detalle
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmTarget(view)
                              setActionError(null)
                            }}
                            className={`text-sm font-medium hover:underline ${
                              view.status === 'PUBLISHED'
                                ? 'text-red-600 dark:text-red-400'
                                : 'text-green-600 dark:text-green-400'
                            }`}
                          >
                            {view.status === 'PUBLISHED' ? 'Despublicar' : 'Republicar'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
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

      {confirmTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-publish-title"
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-900"
          >
            <h2 id="confirm-publish-title" className="text-lg font-semibold">
              {confirmTarget.status === 'PUBLISHED' ? 'Despublicar publicación' : 'Republicar publicación'}
            </h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              {confirmTarget.status === 'PUBLISHED'
                ? 'La publicación dejará de verse en el tablero público.'
                : 'La publicación va a volver a verse en el tablero público.'}
            </p>

            {actionError && (
              <p
                role="alert"
                className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400"
              >
                {actionError}
              </p>
            )}

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeConfirm}
                disabled={actionLoading}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm disabled:opacity-50 dark:border-gray-700"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={actionLoading}
                className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
              >
                {actionLoading
                  ? 'Procesando…'
                  : confirmTarget.status === 'PUBLISHED'
                    ? 'Despublicar'
                    : 'Republicar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
