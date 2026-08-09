// Cada modulo agrega su propia clave aca a medida que se construye
// (lasdoscaras_categories, _hashtags, _filters, _favorites, _draft, _theme,
// _history). Ninguna otra parte del codigo debe escribir un string de
// localStorage a mano.
export const CACHE_KEYS = {
  AUTH: 'lasdoscaras_auth',
} as const
