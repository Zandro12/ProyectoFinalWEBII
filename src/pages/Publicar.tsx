import { useEffect, useState } from 'react'
import type { Category, CreateSourceInput } from '../models'
import { CategoriesService } from '../services/CategoriesService'
import { SideFormSection } from '../components/forms/SideFormSection'
import { HashtagInput } from '../components/forms/HashtagInput'

const TITLE_MAX_LENGTH = 120

export function Publicar() {
  const [categories, setCategories] = useState<Category[]>([])
  const [title, setTitle] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [sideTitle, setSideTitle] = useState('')
  const [sideDescription, setSideDescription] = useState('')
  const [sideSources, setSideSources] = useState<CreateSourceInput[]>([])
  const [counterpartTitle, setCounterpartTitle] = useState('')
  const [counterpartDescription, setCounterpartDescription] = useState('')
  const [counterpartSources, setCounterpartSources] = useState<CreateSourceInput[]>([])
  const [hashtags, setHashtags] = useState<string[]>([])

  useEffect(() => {
    CategoriesService.list()
      .then(({ categories }) => setCategories(categories))
      .catch(() => setCategories([]))
  }, [])

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-semibold">Nueva publicación</h1>

      <form className="flex flex-col gap-4" noValidate>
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
      </form>
    </div>
  )
}
