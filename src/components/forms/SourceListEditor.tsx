import type { CreateSourceInput, SourceType } from '../../models'
import { getYoutubeEmbedUrl } from '../../utils/youtube'

const SOURCE_TYPE_LABEL: Record<SourceType, string> = {
  LINK: 'Enlace',
  YOUTUBE: 'YouTube',
  DOCUMENT: 'Documento',
}

const EMPTY_SOURCE: CreateSourceInput = { type: 'LINK', url: '', label: '' }

interface SourceListEditorProps {
  sources: CreateSourceInput[]
  onChange: (next: CreateSourceInput[]) => void
}

export function SourceListEditor({ sources, onChange }: SourceListEditorProps) {
  function updateSource(index: number, patch: Partial<CreateSourceInput>) {
    onChange(sources.map((source, i) => (i === index ? { ...source, ...patch } : source)))
  }

  function removeSource(index: number) {
    onChange(sources.filter((_, i) => i !== index))
  }

  function addSource() {
    onChange([...sources, { ...EMPTY_SOURCE }])
  }

  return (
    <div className="mt-3 flex flex-col gap-3">
      <p className="text-sm font-medium">Fuentes</p>

      {sources.map((source, index) => {
        const embedUrl = source.type === 'YOUTUBE' ? getYoutubeEmbedUrl(source.url) : null
        return (
          <div key={index} className="rounded-lg border border-gray-200 p-3 dark:border-gray-700">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <select
                aria-label="Tipo de fuente"
                value={source.type}
                onChange={(e) => updateSource(index, { type: e.target.value as SourceType })}
                className="rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
              >
                {Object.entries(SOURCE_TYPE_LABEL).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>

              <input
                type="url"
                required
                placeholder="URL"
                aria-label="URL de la fuente"
                value={source.url}
                onChange={(e) => updateSource(index, { url: e.target.value })}
                className="flex-1 rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
              />

              <input
                type="text"
                placeholder="Título descriptivo"
                aria-label="Título de la fuente"
                value={source.label ?? ''}
                onChange={(e) => updateSource(index, { label: e.target.value })}
                className="flex-1 rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
              />

              <button
                type="button"
                onClick={() => removeSource(index)}
                className="text-sm text-red-600 hover:underline dark:text-red-400"
              >
                Eliminar
              </button>
            </div>

            {embedUrl && (
              <div className="mt-3 aspect-video w-full max-w-md overflow-hidden rounded-lg">
                <iframe
                  src={embedUrl}
                  title="Vista previa de YouTube"
                  className="h-full w-full"
                  allowFullScreen
                />
              </div>
            )}
          </div>
        )
      })}

      {sources.length === 0 && (
        <p className="text-xs text-gray-500 dark:text-gray-400">Agregá al menos una fuente.</p>
      )}

      <button
        type="button"
        onClick={addSource}
        className="self-start rounded-lg border border-gray-300 px-3 py-1.5 text-sm dark:border-gray-700"
      >
        + Agregar fuente
      </button>
    </div>
  )
}
