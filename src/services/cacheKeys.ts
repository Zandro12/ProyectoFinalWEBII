// Cada modulo agrega su propia clave aca a medida que se construye.
// Ninguna otra parte del codigo debe escribir un string de
// localStorage a mano.
export const CACHE_KEYS = {
  AUTH: 'lasdoscaras_auth',
  CATEGORIES: 'lasdoscaras_categories',
  HASHTAGS: 'lasdoscaras_hashtags',
  FILTERS: 'lasdoscaras_filters',
  HISTORY: 'lasdoscaras_history',
  FAVORITES: 'lasdoscaras_favorites',
  THEME: 'lasdoscaras_theme',
  DRAFT: 'lasdoscaras_draft',
} as const

export const CACHE_TTL = {
  CATEGORIES: 60 * 60 * 1000,
  HASHTAGS: 30 * 60 * 1000,
} as const
