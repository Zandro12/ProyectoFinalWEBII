import type { MouseEvent } from 'react'
import { useToast } from '../../hooks/useToast'
import { shareUrl } from '../../utils/share'

interface ShareButtonProps {
  viewId: string
  title: string
  className?: string
  stopPropagation?: boolean
}

export function ShareButton({ viewId, title, className, stopPropagation }: ShareButtonProps) {
  const { showToast } = useToast()

  async function handleShare(event: MouseEvent) {
    if (stopPropagation) event.stopPropagation()

    const url = `${window.location.origin}/views/${viewId}`
    const result = await shareUrl(url, title)

    if (result === 'copied') showToast('Enlace copiado.', 'success')
    if (result === 'failed') showToast('No se pudo compartir el enlace.', 'error')
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      aria-label="Compartir publicación"
      className={className ?? 'text-base leading-none'}
    >
      <span aria-hidden="true">🔗</span>
    </button>
  )
}
