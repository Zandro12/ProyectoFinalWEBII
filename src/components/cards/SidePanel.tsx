import type { ViewSide } from '../../models'
import { getYoutubeEmbedUrl } from '../../utils/youtube'

const SOURCE_LABEL: Record<ViewSide['sources'][number]['type'], string> = {
  LINK: 'Enlace',
  YOUTUBE: 'YouTube',
  DOCUMENT: 'Documento',
}

interface SidePanelProps {
  side: ViewSide
  label: 'Postura' | 'Contrapostura'
  accent: 'fuchsia' | 'indigo'
  canReact: boolean
  submitting: boolean
  onReact: (type: 'like' | 'dislike') => void
}

export function SidePanel({ side, label, accent, canReact, submitting, onReact }: SidePanelProps) {
  const accentText = accent === 'fuchsia' ? 'text-fuchsia-600 dark:text-fuchsia-400' : 'text-indigo-600 dark:text-indigo-400'
  const accentBorder = accent === 'fuchsia' ? 'border-fuchsia-200 dark:border-fuchsia-900' : 'border-indigo-200 dark:border-indigo-900'

  return (
    <div className={`min-w-0 rounded-xl border ${accentBorder} bg-white p-5 dark:bg-gray-900/60`}>
      <p className={`text-xs font-semibold tracking-wide uppercase ${accentText}`}>{label}</p>
      <h2 className="mt-1 [overflow-wrap:anywhere] text-lg font-semibold">{side.title}</h2>
      <p className="mt-2 min-w-0 [overflow-wrap:anywhere] whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-300">
        {side.description}
      </p>

      {side.sources.length > 0 && (
        <ul className="mt-4 flex flex-col gap-3">
          {side.sources.map((source) => {
            const embedUrl = source.type === 'YOUTUBE' ? getYoutubeEmbedUrl(source.url) : null
            return (
              <li key={source.id} className="text-sm">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`underline ${accentText}`}
                >
                  {source.label ?? SOURCE_LABEL[source.type]}
                </a>

                {embedUrl && (
                  <div className="mt-2 aspect-video w-full max-w-md overflow-hidden rounded-lg">
                    <iframe
                      src={embedUrl}
                      title={source.label ?? `Video de ${label.toLowerCase()}`}
                      className="h-full w-full"
                      allowFullScreen
                    />
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          disabled={!canReact || submitting}
          onClick={() => onReact('like')}
          aria-pressed={side.myReaction === 'LIKE'}
          aria-label={`Me gusta la ${label.toLowerCase()} — ${side.likeCount}`}
          className={`rounded-lg border px-3 py-1.5 text-sm transition disabled:cursor-not-allowed disabled:opacity-40 ${
            side.myReaction === 'LIKE'
              ? 'border-fuchsia-500 bg-fuchsia-50 dark:bg-fuchsia-950/50'
              : 'border-gray-300 dark:border-gray-700'
          }`}
        >
          <span aria-hidden="true">👍</span> {side.likeCount}
        </button>
        <button
          type="button"
          disabled={!canReact || submitting}
          onClick={() => onReact('dislike')}
          aria-pressed={side.myReaction === 'DISLIKE'}
          aria-label={`No me gusta la ${label.toLowerCase()} — ${side.dislikeCount}`}
          className={`rounded-lg border px-3 py-1.5 text-sm transition disabled:cursor-not-allowed disabled:opacity-40 ${
            side.myReaction === 'DISLIKE'
              ? 'border-gray-500 bg-gray-100 dark:bg-gray-800'
              : 'border-gray-300 dark:border-gray-700'
          }`}
        >
          <span aria-hidden="true">👎</span> {side.dislikeCount}
        </button>
      </div>
    </div>
  )
}
