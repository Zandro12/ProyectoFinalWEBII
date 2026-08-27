import { Link, useNavigate } from 'react-router-dom'
import type { PoliticalView } from '../../models'
import { formatDate } from '../../utils/formatDate'
import { useFavorite } from '../../hooks/useFavorite'
import { ShareButton } from '../common/ShareButton'

export function ViewCard({ view }: { view: PoliticalView }) {
  const navigate = useNavigate()
  const { isFavorite, toggle, submitting, canFavorite } = useFavorite(view.id, view.isFavorite)
  const side = view.sides.find((s) => s.type === 'SIDE')
  const counterpart = view.sides.find((s) => s.type === 'COUNTERPART')

  return (
    <div
      role="link"
      tabIndex={0}
      onClick={() => navigate(`/views/${view.id}`)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') navigate(`/views/${view.id}`)
      }}
      className="block min-w-0 cursor-pointer rounded-xl border border-gray-200 bg-white p-4 transition hover:border-fuchsia-300 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-500 dark:border-gray-800 dark:bg-gray-900/60 dark:hover:border-fuchsia-800"
    >
      <div className="mb-3 flex items-center justify-between gap-2 text-xs">
        <span className="rounded-full bg-fuchsia-100 px-2.5 py-1 font-medium text-fuchsia-700 dark:bg-fuchsia-950 dark:text-fuchsia-300">
          {view.category.name}
        </span>
        <div className="flex items-center gap-2">
          <span className="text-gray-500 dark:text-gray-400">{formatDate(view.createdAt)}</span>
          <ShareButton
            viewId={view.id}
            title={side?.title ?? 'LasDosCaras'}
            stopPropagation
          />
          {canFavorite && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                toggle()
              }}
              disabled={submitting}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
              className="text-base leading-none disabled:opacity-50"
            >
              <span aria-hidden="true">{isFavorite ? '❤️' : '🤍'}</span>
            </button>
          )}
        </div>
      </div>

      {view.hashtags.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-1.5 text-xs text-gray-500 dark:text-gray-400">
          {view.hashtags.map((hashtag) => (
            <span key={hashtag.id}>#{hashtag.name}</span>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-wide text-fuchsia-600 uppercase dark:text-fuchsia-400">
            Postura
          </p>
          <p className="line-clamp-2 [overflow-wrap:anywhere] font-medium">{side?.title}</p>
          {side?.description && (
            <p className="mt-1 line-clamp-2 [overflow-wrap:anywhere] text-sm text-gray-500 dark:text-gray-400">
              {side.description}
            </p>
          )}
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            <span aria-hidden="true">👍</span> {side?.likeCount ?? 0} · <span aria-hidden="true">👎</span>{' '}
            {side?.dislikeCount ?? 0}
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-wide text-indigo-600 uppercase dark:text-indigo-400">
            Contrapostura
          </p>
          <p className="line-clamp-2 [overflow-wrap:anywhere] font-medium">{counterpart?.title}</p>
          {counterpart?.description && (
            <p className="mt-1 line-clamp-2 [overflow-wrap:anywhere] text-sm text-gray-500 dark:text-gray-400">
              {counterpart.description}
            </p>
          )}
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            <span aria-hidden="true">👍</span> {counterpart?.likeCount ?? 0} · <span aria-hidden="true">👎</span>{' '}
            {counterpart?.dislikeCount ?? 0}
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
        <span className="min-w-0 truncate">
          por{' '}
          <Link
            to={`/authors/${view.author.id}`}
            onClick={(e) => e.stopPropagation()}
            className="hover:underline"
          >
            {view.author.name}
          </Link>
        </span>
        <span className="shrink-0">
          <span aria-hidden="true">💬</span> {view._count.threads}
        </span>
      </div>
    </div>
  )
}
