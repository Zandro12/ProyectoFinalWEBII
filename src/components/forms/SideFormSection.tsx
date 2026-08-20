import type { CreateSourceInput } from '../../models'
import { SourceListEditor } from './SourceListEditor'

export const MIN_DESCRIPTION_LENGTH = 100

interface SideFormSectionProps {
  idPrefix: string
  label: 'Postura' | 'Contrapostura'
  title: string
  description: string
  sources: CreateSourceInput[]
  onTitleChange: (value: string) => void
  onDescriptionChange: (value: string) => void
  onSourcesChange: (next: CreateSourceInput[]) => void
}

export function SideFormSection({
  idPrefix,
  label,
  title,
  description,
  sources,
  onTitleChange,
  onDescriptionChange,
  onSourcesChange,
}: SideFormSectionProps) {
  const remaining = MIN_DESCRIPTION_LENGTH - description.length

  return (
    <fieldset className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
      <legend className="px-1 text-sm font-semibold">{label}</legend>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${idPrefix}-title`} className="text-sm font-medium">
          Título de la {label.toLowerCase()}
        </label>
        <input
          id={`${idPrefix}-title`}
          type="text"
          required
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        />
      </div>

      <div className="mt-3 flex flex-col gap-1.5">
        <label htmlFor={`${idPrefix}-description`} className="text-sm font-medium">
          Argumento
        </label>
        <textarea
          id={`${idPrefix}-description`}
          required
          rows={6}
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        />
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {remaining > 0 ? `Faltan al menos ${remaining} caracteres.` : `${description.length} caracteres.`}
        </span>
      </div>

      <SourceListEditor sources={sources} onChange={onSourcesChange} />
    </fieldset>
  )
}
