import { useEffect, useState } from 'react'
import type { Category } from '../models'
import { CategoriesService } from '../services/CategoriesService'
import { CacheService } from '../services/CacheService'
import { CACHE_KEYS, CACHE_TTL } from '../services/cacheKeys'

// Cache-first: usada por Tablero (filtro) y Navbar (acceso rapido), asi
// ambas comparten la misma copia de lasdoscaras_categories en vez de
// pedirla dos veces.
export function useCategories() {
  const [categories, setCategories] = useState<Category[]>(
    () => CacheService.read<Category[]>(CACHE_KEYS.CATEGORIES) ?? [],
  )

  useEffect(() => {
    if (CacheService.read<Category[]>(CACHE_KEYS.CATEGORIES)) return

    let cancelled = false
    CategoriesService.list()
      .then(({ categories: loaded }) => {
        if (cancelled) return
        CacheService.write(CACHE_KEYS.CATEGORIES, loaded, CACHE_TTL.CATEGORIES)
        setCategories(loaded)
      })
      .catch(() => {
        // El Tablero/Navbar simplemente quedan sin categorias hasta el
        // proximo intento; no es un error que deba interrumpir la pagina.
      })

    return () => {
      cancelled = true
    }
  }, [])

  return categories
}
