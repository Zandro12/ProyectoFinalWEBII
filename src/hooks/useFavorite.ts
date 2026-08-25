import { useState } from 'react'
import { useAuth } from './useAuth'
import { FavoritesService } from '../services/FavoritesService'
import { CacheService } from '../services/CacheService'
import { CACHE_KEYS } from '../services/cacheKeys'

function readFavoriteIds(): string[] {
  return CacheService.read<string[]>(CACHE_KEYS.FAVORITES) ?? []
}

export function useFavorite(viewId: string, initialIsFavorite: boolean) {
  const { token, isAuthenticated } = useAuth()
  const [isFavorite, setIsFavorite] = useState(() => {
    const cached = CacheService.read<string[]>(CACHE_KEYS.FAVORITES)
    return cached ? cached.includes(viewId) : initialIsFavorite
  })
  const [submitting, setSubmitting] = useState(false)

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
    } catch {
      // El corazon no se mueve si el API rechaza la accion; el usuario
      // puede reintentar.
    } finally {
      setSubmitting(false)
    }
  }

  return { isFavorite, toggle, submitting, canFavorite: isAuthenticated }
}
