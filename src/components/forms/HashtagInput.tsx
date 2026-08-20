import { useEffect, useState, type KeyboardEvent } from 'react'
import { HashtagsService } from '../../services/HashtagsService'
import type { Hashtag } from '../../models'

const SUGGESTIONS_DEBOUNCE_MS = 300

interface HashtagInputProps {
  hashtags: string[]
  onChange: (next: string[]) => void
}

export function HashtagInput({ hashtags, onChange }: HashtagInputProps) {
  const [draft, setDraft] = useState('')
  const [suggestions, setSuggestions] = useState<Hashtag[]>([])

  useEffect(() => {
    const term = draft.trim()
    if (!term) {
      setSuggestions([])
      return
    }

    let cancelled = false
    const timer = setTimeout(() => {
      HashtagsService.list(term)
        .then(({ hashtags: results }) => {
          if (!cancelled) setSuggestions(results.filter((h) => !hashtags.includes(h.name)))
        })
        .catch(() => {
          if (!cancelled) setSuggestions([])
        })
    }, SUGGESTIONS_DEBOUNCE_MS)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [draft, hashtags])

  function addHashtag(value: string) {
    setDraft('')
    setSuggestions([])
    if (!value || hashtags.includes(value)) return
    onChange([...hashtags, value])
  }

  function commitDraft() {
    addHashtag(draft.trim().replace(/^#/, ''))
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      commitDraft()
    }
  }

  function removeHashtag(value: string) {
    onChange(hashtags.filter((h) => h !== value))
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="hashtags" className="text-sm font-medium">
        Hashtags
      </label>

      {hashtags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {hashtags.map((hashtag) => (
            <span
              key={hashtag}
              className="flex items-center gap-1 rounded-full bg-fuchsia-100 px-2.5 py-1 text-xs font-medium text-fuchsia-700 dark:bg-fuchsia-950 dark:text-fuchsia-300"
            >
              #{hashtag}
              <button
                type="button"
                onClick={() => removeHashtag(hashtag)}
                aria-label={`Quitar hashtag ${hashtag}`}
                className="text-fuchsia-500 hover:text-fuchsia-700 dark:text-fuchsia-400 dark:hover:text-fuchsia-200"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="relative">
        <input
          id="hashtags"
          type="text"
          placeholder="Escribí y presioná Enter o coma"
          autoComplete="off"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={commitDraft}
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        />

        {suggestions.length > 0 && (
          <ul className="absolute z-10 mt-1 w-full rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900">
            {suggestions.map((suggestion) => (
              <li key={suggestion.id}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => addHashtag(suggestion.name)}
                  className="block w-full px-3 py-1.5 text-left text-sm hover:bg-fuchsia-50 dark:hover:bg-fuchsia-950/50"
                >
                  #{suggestion.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
