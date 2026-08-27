import { useEffect, useState } from 'react'
import type { Category } from '../models'
import { CategoriesService } from '../services/CategoriesService'
import { CacheService } from '../services/CacheService'
import { CACHE_KEYS, CACHE_TTL } from '../services/cacheKeys'

// Cache-first: usada por Tablero (filtro) y Navbar (acceso rapido), asi
// ambas comparten la misma copia de lasdoscaras_categories en vez de
// pedirla dos veces.
export function useCategories() {
  const [categories, setCategories] = useState<Category[]>(() => {
    const fresh = CacheService.read<Category[]>(CACHE_KEYS.CATEGORIES)
    if (fresh) return fresh
    // No hay copia fresca, pero si hay una vencida es mejor mostrarla que
    // un dropdown vacio mientras se resuelve el fetch de abajo.
    return CacheService.readStale<Category[]>(CACHE_KEYS.CATEGORIES)?.value ?? []
  })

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
        // El API no respondio: si habia una copia vencida en cache, ya
        // quedo cargada por el estado inicial de arriba. No hay nada mas
        // que hacer salvo esperar al proximo intento.
      })

    return () => {
      cancelled = true
    }
  }, [])

  return categories
}
