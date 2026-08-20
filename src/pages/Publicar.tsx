import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { Category, CreateSourceInput } from '../models'
import { CategoriesService } from '../services/CategoriesService'
import { ViewsService } from '../services/ViewsService'
import { ApiClientError } from '../services/ApiClientError'
import { useAuth } from '../hooks/useAuth'
import { SideFormSection, MIN_DESCRIPTION_LENGTH } from '../components/forms/SideFormSection'
import { HashtagInput } from '../components/forms/HashtagInput'
import type { CreateSideInput } from '../models'

const TITLE_MAX_LENGTH = 120

function publishErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message
  return 'Ocurrió un error inesperado. Intentá de nuevo.'
}

function cleanSources(sources: CreateSourceInput[]): CreateSourceInput[] {
  // El API rechaza label: "" (min 1 caracter si viene presente); si esta
  // vacio se omite el campo por completo en vez de mandar string vacio.
  return sources.map((source) => ({
    type: source.type,
    url: source.url,
    ...(source.label?.trim() ? { label: source.label.trim() } : {}),
  }))
}

function validateSide(side: CreateSideInput, label: string): string | null {
  if (!side.title.trim()) return `Falta el título de la ${label}.`
  if (side.description.trim().length < MIN_DESCRIPTION_LENGTH) {
    return `El argumento de la ${label} debe tener al menos ${MIN_DESCRIPTION_LENGTH} caracteres.`
  }
  if (side.sources.length === 0) return `Agregá al menos una fuente en la ${label}.`
  if (side.sources.some((source) => !source.url.trim())) return `Completá la URL de todas las fuentes de la ${label}.`
  return null
}

export function Publicar() {
  const { id } = useParams<{ id: string }>()
  const isEditMode = Boolean(id)
  const { token } = useAuth()
  const navigate = useNavigate()
  const [categories, setCategories] = useState<Category[]>([])
  const [loadingView, setLoadingView] = useState(isEditMode)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [sideTitle, setSideTitle] = useState('')
  const [sideDescription, setSideDescription] = useState('')
  const [sideSources, setSideSources] = useState<CreateSourceInput[]>([])
  const [counterpartTitle, setCounterpartTitle] = useState('')
  const [counterpartDescription, setCounterpartDescription] = useState('')
  const [counterpartSources, setCounterpartSources] = useState<CreateSourceInput[]>([])
  const [hashtags, setHashtags] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    CategoriesService.list()
      .then(({ categories }) => setCategories(categories))
      .catch(() => setCategories([]))
  }, [])

  useEffect(() => {
    if (!id) return
    let cancelled = false
    setLoadingView(true)
    setLoadError(null)

    ViewsService.getById(id, token)
      .then(({ view }) => {
        if (cancelled) return
        const side = view.sides.find((s) => s.type === 'SIDE')
        const counterpart = view.sides.find((s) => s.type === 'COUNTERPART')
        setCategoryId(view.categoryId)
        setHashtags(view.hashtags.map((h) => h.name))
        setSideTitle(side?.title ?? '')
        setSideDescription(side?.description ?? '')
        setSideSources(side?.sources.map((s) => ({ type: s.type, url: s.url, label: s.label ?? undefined })) ?? [])
        setCounterpartTitle(counterpart?.title ?? '')
        setCounterpartDescription(counterpart?.description ?? '')
        setCounterpartSources(
          counterpart?.sources.map((s) => ({ type: s.type, url: s.url, label: s.label ?? undefined })) ?? [],
        )
      })
      .catch(() => {
        if (!cancelled) setLoadError('No se pudo cargar esta publicación para editarla.')
      })
      .finally(() => {
        if (!cancelled) setLoadingView(false)
      })

    return () => {
      cancelled = true
    }
  }, [id, token])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (submitting || !token) return

    const side: CreateSideInput = { title: sideTitle, description: sideDescription, sources: cleanSources(sideSources) }
    const counterpart: CreateSideInput = {
      title: counterpartTitle,
      description: counterpartDescription,
      sources: cleanSources(counterpartSources),
    }

    if (!title.trim()) {
      setError('El título de la publicación es obligatorio.')
      return
    }
    if (!categoryId) {
      setError('Seleccioná una categoría.')
      return
    }
    const sideError = validateSide(side, 'Postura') ?? validateSide(counterpart, 'Contrapostura')
    if (sideError) {
      setError(sideError)
      return
    }

    setSubmitting(true)
    setError(null)
    try {
      // El API no persiste un titulo a nivel de publicacion (solo por lado);
      // el campo "title" de este formulario queda sin enviar.
      const input = { categoryId, side, counterpart, hashtags }
      const { view } = isEditMode && id
        ? await ViewsService.update(id, input, token)
        : await ViewsService.create(input, token)
      navigate(`/views/${view.id}`)
    } catch (err) {
      setError(publishErrorMessage(err))
      setSubmitting(false)
    }
  }

  function isDirty() {
    return (
      title.trim() !== '' ||
      categoryId !== '' ||
      hashtags.length > 0 ||
      sideTitle.trim() !== '' ||
      sideDescription.trim() !== '' ||
      sideSources.length > 0 ||
      counterpartTitle.trim() !== '' ||
      counterpartDescription.trim() !== '' ||
      counterpartSources.length > 0
    )
  }

  function handleCancel() {
    if (isDirty() && !window.confirm('¿Descartar los cambios sin guardar?')) return
    navigate(-1)
  }

  if (loadingView) {
    return <p className="text-sm text-gray-500 dark:text-gray-400">Cargando publicación…</p>
  }

  if (loadError) {
    return (
      <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400">
        {loadError}
      </p>
    )
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-semibold">{isEditMode ? 'Editar publicación' : 'Nueva publicación'}</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="title" className="text-sm font-medium">
            Título de la publicación
          </label>
          <input
            id="title"
            type="text"
            required
            maxLength={TITLE_MAX_LENGTH}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
          />
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {title.length}/{TITLE_MAX_LENGTH}
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="category" className="text-sm font-medium">
            Categoría
          </label>
          <select
            id="category"
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
          >
            <option value="">Seleccioná una categoría</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <HashtagInput hashtags={hashtags} onChange={setHashtags} />

        <SideFormSection
          idPrefix="side"
          label="Postura"
          title={sideTitle}
          description={sideDescription}
          sources={sideSources}
          onTitleChange={setSideTitle}
          onDescriptionChange={setSideDescription}
          onSourcesChange={setSideSources}
        />

        <SideFormSection
          idPrefix="counterpart"
          label="Contrapostura"
          title={counterpartTitle}
          description={counterpartDescription}
          sources={counterpartSources}
          onTitleChange={setCounterpartTitle}
          onDescriptionChange={setCounterpartDescription}
          onSourcesChange={setCounterpartSources}
        />

        {error && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400">
            {error}
          </p>
        )}

        <div className="mt-2 flex items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-gradient-to-r from-fuchsia-600 to-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (isEditMode ? 'Guardando…' : 'Publicando…') : isEditMode ? 'Guardar cambios' : 'Publicar'}
          </button>
          <button
            type="button"
            onClick={handleCancel}
            disabled={submitting}
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  )
}
