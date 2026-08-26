import { useEffect, useState } from 'react'
import { useAuth } from './useAuth'
import { useToast } from './useToast'
import { FavoritesService } from '../services/FavoritesService'
import { CacheService } from '../services/CacheService'
import { CACHE_KEYS } from '../services/cacheKeys'

function readFavoriteIds(): string[] {
  return CacheService.read<string[]>(CACHE_KEYS.FAVORITES) ?? []
}

export function useFavorite(viewId: string, initialIsFavorite: boolean) {
  const { token, isAuthenticated } = useAuth()
  const { showToast } = useToast()
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite)
  const [submitting, setSubmitting] = useState(false)

  // view.id puede llegar vacio en el primer render (por ejemplo en Detalle,
  // mientras la vista todavia esta cargando), asi que el estado inicial se
  // recalcula cuando viewId realmente esta disponible, no solo al montar.
  useEffect(() => {
    if (!viewId) return
    const cached = CacheService.read<string[]>(CACHE_KEYS.FAVORITES)
    setIsFavorite(cached ? cached.includes(viewId) : initialIsFavorite)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewId])

  async function toggle() {
    if (!isAuthenticated || !token || submitting) return

    setSubmitting(true)
    const previous = isFavorite
    try {
      if (previous) {
        await FavoritesService.remove(viewId, token)
        CacheService.write(
          CACHE_KEYS.FAVORITES,
          readFavoriteIds().filter((id) => id !== viewId),
        )
      } else {
        await FavoritesService.add(viewId, token)
        CacheService.write(CACHE_KEYS.FAVORITES, [...readFavoriteIds(), viewId])
      }
      setIsFavorite(!previous)
      // Mismo mensaje de exito que ya usa Douglas en Perfil.tsx al quitar un
      // favorito desde ahi, para que sea consistente sin importar desde
      // donde se togglea.
      showToast(previous ? 'Se quitó de tus favoritos.' : 'Se agregó a tus favoritos.', 'success')
    } catch {
      // El corazon no se mueve si el API rechaza la accion; el usuario
      // puede reintentar. Antes esto fallaba en silencio, sin avisar nada.
      showToast(
        previous ? 'No se pudo quitar de favoritos. Intentá de nuevo.' : 'No se pudo guardar en favoritos. Intentá de nuevo.',
        'error',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return { isFavorite, toggle, submitting, canFavorite: isAuthenticated }
}
