import { useEffect, useState, type FormEvent } from 'react'
import type { Category } from '../../models'
import { AdminCategoriesService } from '../../services/AdminCategoriesService'
import { ApiClientError } from '../../services/ApiClientError'
import { useAuth } from '../../hooks/useAuth'

type FormState = { mode: 'create' } | { mode: 'edit'; category: Category }

export function CategoriesPanel() {
  const { token } = useAuth()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [formState, setFormState] = useState<FormState | null>(null)
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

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

  function openCreate() {
    setFormState({ mode: 'create' })
    setName('')
    setFormError(null)
  }

  function openEdit(category: Category) {
    setFormState({ mode: 'edit', category })
    setName(category.name)
    setFormError(null)
  }

  function closeForm() {
    setFormState(null)
    setFormError(null)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!formState || !token || submitting) return

    const trimmedName = name.trim()
    if (!trimmedName) {
      setFormError('El nombre no puede estar vacío.')
      return
    }

    const isDuplicate = categories.some(
      (c) =>
        c.name.toLowerCase() === trimmedName.toLowerCase() &&
        !(formState.mode === 'edit' && c.id === formState.category.id),
    )
    if (isDuplicate) {
      setFormError('Ya existe una categoría con ese nombre.')
      return
    }

    setSubmitting(true)
    setFormError(null)
    try {
      if (formState.mode === 'create') {
        const { category } = await AdminCategoriesService.create({ name: trimmedName }, token)
        setCategories((prev) => [...prev, category])
        setSuccessMessage(`Categoría "${category.name}" creada.`)
      } else {
        const { category } = await AdminCategoriesService.update(formState.category.id, { name: trimmedName }, token)
        setCategories((prev) => prev.map((c) => (c.id === category.id ? category : c)))
        setSuccessMessage(`Categoría "${category.name}" actualizada.`)
      }
      setFormState(null)
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 409) {
        setFormError('Ya existe una categoría con ese nombre.')
      } else {
        setFormError('No se pudo guardar la categoría. Intentá de nuevo.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  function closeDelete() {
    setDeleteTarget(null)
    setDeleteError(null)
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget || !token) return
    setDeleting(true)
    setDeleteError(null)
    try {
      await AdminCategoriesService.remove(deleteTarget.id, token)
      setCategories((prev) =>
        prev.map((c) => (c.id === deleteTarget.id ? { ...c, deletedAt: new Date().toISOString() } : c)),
      )
      setSuccessMessage(`Categoría "${deleteTarget.name}" eliminada.`)
      setDeleteTarget(null)
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 409) {
        setDeleteError('No se puede eliminar: tiene publicaciones asociadas.')
      } else {
        setDeleteError('No se pudo eliminar la categoría. Intentá de nuevo.')
      }
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Gestión de categorías</h1>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-gradient-to-r from-fuchsia-600 to-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
        >
          Nueva categoría
        </button>
      </div>

      {successMessage && (
        <p
          role="status"
          className="mb-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/50 dark:text-green-400"
        >
          {successMessage}
        </p>
      )}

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
                <th className="px-4 py-3">Acción</th>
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
                  <td className="px-4 py-3">
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => openEdit(category)}
                        className="text-sm font-medium text-fuchsia-600 hover:underline dark:text-fuchsia-400"
                      >
                        Editar
                      </button>
                      {!category.deletedAt && (
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteTarget(category)
                            setDeleteError(null)
                          }}
                          className="text-sm font-medium text-red-600 hover:underline dark:text-red-400"
                        >
                          Eliminar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {formState && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-form-title"
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-900"
          >
            <h2 id="category-form-title" className="text-lg font-semibold">
              {formState.mode === 'create' ? 'Nueva categoría' : 'Editar categoría'}
            </h2>

            <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3" noValidate>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="category-name" className="text-sm font-medium">
                  Nombre
                </label>
                <input
                  id="category-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-fuchsia-500 focus:ring-2 focus:ring-fuchsia-500/30 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                />
              </div>

              {formError && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400"
                >
                  {formError}
                </p>
              )}

              <div className="mt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={submitting}
                  className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm disabled:opacity-50 dark:border-gray-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-gradient-to-r from-fuchsia-600 to-indigo-600 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
                >
                  {submitting ? 'Guardando…' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-category-title"
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-900"
          >
            <h2 id="delete-category-title" className="text-lg font-semibold">
              Eliminar categoría
            </h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              ¿Eliminar "{deleteTarget.name}"? Quedará marcada como inactiva y esta acción no se puede deshacer.
            </p>

            {deleteError && (
              <p
                role="alert"
                className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400"
              >
                {deleteError}
              </p>
            )}

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeDelete}
                disabled={deleting}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm disabled:opacity-50 dark:border-gray-700"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={deleting}
                className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
              >
                {deleting ? 'Eliminando…' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
