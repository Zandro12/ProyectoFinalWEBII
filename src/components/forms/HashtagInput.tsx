import { useState, type KeyboardEvent } from 'react'

interface HashtagInputProps {
  hashtags: string[]
  onChange: (next: string[]) => void
}

export function HashtagInput({ hashtags, onChange }: HashtagInputProps) {
  const [draft, setDraft] = useState('')

  function commitDraft() {
    const value = draft.trim().replace(/^#/, '')
    setDraft('')
    if (!value) return
    if (hashtags.includes(value)) return
    onChange([...hashtags, value])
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

      <input
        id="hashtags"
        type="text"
        placeholder="Escribí y presioná Enter o coma"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={commitDraft}
        className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
      />
    </div>
  )
}
