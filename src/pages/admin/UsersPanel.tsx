import { useEffect, useState } from 'react'
import type { ListAdminUsersResponse, User } from '../../models'
import { AdminUsersService } from '../../services/AdminUsersService'
import { useAuth } from '../../hooks/useAuth'
import { formatDate } from '../../utils/formatDate'

const PAGE_SIZE = 10

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Pendiente',
  ACTIVE: 'Activo',
  SUSPENDED: 'Baneado',
}

const STATUS_BADGE: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-400',
  ACTIVE: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-400',
  SUSPENDED: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-400',
}

export function UsersPanel() {
  const { token, user: currentUser } = useAuth()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<ListAdminUsersResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [confirmTarget, setConfirmTarget] = useState<User | null>(null)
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

    AdminUsersService.list({ page, limit: PAGE_SIZE, search: search || undefined }, token)
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch(() => {
        if (!cancelled) setError('No se pudieron cargar los usuarios. Intentá de nuevo.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [token, page, search])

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
      const { user: updated } =
        confirmTarget.status === 'SUSPENDED'
          ? await AdminUsersService.unban(confirmTarget.id, token)
          : await AdminUsersService.ban(confirmTarget.id, token)

      setData((prev) =>
        prev ? { ...prev, users: prev.users.map((u) => (u.id === updated.id ? updated : u)) } : prev,
      )
      setSuccessMessage(
        updated.status === 'SUSPENDED' ? `${updated.name} fue baneado.` : `${updated.name} fue reactivado.`,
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
      <h1 className="mb-6 text-2xl font-semibold">Gestión de usuarios</h1>

      <input
        type="search"
        aria-label="Buscar por nombre o correo"
        placeholder="Buscar por nombre o correo…"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value)
          setPage(1)
        }}
        className="mb-6 w-full max-w-sm rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-fuchsia-500 focus:ring-2 focus:ring-fuchsia-500/30 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
      />

      {successMessage && (
        <p
          role="status"
          className="mb-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/50 dark:text-green-400"
        >
          {successMessage}
        </p>
      )}

      {loading && <p className="text-sm text-gray-500 dark:text-gray-400">Cargando usuarios…</p>}

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400"
        >
          {error}
        </p>
      )}

      {!loading && !error && data && data.users.length === 0 && (
        <p className="text-sm text-gray-500 dark:text-gray-400">No se encontraron usuarios.</p>
      )}

      {!loading && !error && data && data.users.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-900 dark:text-gray-400">
                <tr>
                  <th className="px-4 py-3">Nombre</th>
                  <th className="px-4 py-3">Correo</th>
                  <th className="px-4 py-3">Rol</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3">Registro</th>
                  <th className="px-4 py-3">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {data.users.map((user) => (
                  <tr key={user.id}>
                    <td className="px-4 py-3">{user.name}</td>
                    <td className="px-4 py-3">{user.email}</td>
                    <td className="px-4 py-3">{user.role}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[user.status]}`}>
                        {STATUS_LABEL[user.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3">{formatDate(user.createdAt)}</td>
                    <td className="px-4 py-3">
                      {currentUser?.id === user.id ? (
                        <span className="text-xs text-gray-400">No podés banearte a vos mismo</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmTarget(user)
                            setActionError(null)
                          }}
                          className="text-sm font-medium text-fuchsia-600 hover:underline dark:text-fuchsia-400"
                        >
                          {user.status === 'SUSPENDED' ? 'Desbanear' : 'Banear'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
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
            aria-labelledby="confirm-ban-title"
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-900"
          >
            <h2 id="confirm-ban-title" className="text-lg font-semibold">
              {confirmTarget.status === 'SUSPENDED' ? 'Desbanear usuario' : 'Banear usuario'}
            </h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              {confirmTarget.status === 'SUSPENDED'
                ? `¿Reactivar a ${confirmTarget.name}?`
                : `¿Banear a ${confirmTarget.name}? No va a poder iniciar sesión.`}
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
                {actionLoading ? 'Procesando…' : confirmTarget.status === 'SUSPENDED' ? 'Desbanear' : 'Banear'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
