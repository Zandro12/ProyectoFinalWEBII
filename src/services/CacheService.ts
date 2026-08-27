interface CacheEnvelope<T> {
  value: T
  expiresAt: number | null
}

export interface StaleRead<T> {
  value: T
  isExpired: boolean
}

function readEnvelope<T>(key: string): CacheEnvelope<T> | null {
  const raw = localStorage.getItem(key)
  if (!raw) return null

  try {
    return JSON.parse(raw) as CacheEnvelope<T>
  } catch {
    // Dato corrupto: ese sí no sirve como fallback de nada, se limpia.
    localStorage.removeItem(key)
    return null
  }
}

function isExpired(envelope: CacheEnvelope<unknown>): boolean {
  return envelope.expiresAt !== null && Date.now() > envelope.expiresAt
}

// Lectura "fresca": null si no hay dato o si vencio el TTL. No borra el
// dato vencido de localStorage — sigue ahi para readStale como fallback
// cuando el API no responde (ver enunciado: "si el API falla y hay datos
// en cache, aunque expirados, mostrarlos con indicador visual").
function read<T>(key: string): T | null {
  const envelope = readEnvelope<T>(key)
  if (!envelope || isExpired(envelope)) return null
  return envelope.value
}

// Lectura que ignora el TTL: devuelve el dato aunque haya vencido, junto
// con si esta vencido, para que el caller decida si lo muestra como
// fallback (ej. el API no respondio) y con que indicador visual.
function readStale<T>(key: string): StaleRead<T> | null {
  const envelope = readEnvelope<T>(key)
  if (!envelope) return null
  return { value: envelope.value, isExpired: isExpired(envelope) }
}

function write<T>(key: string, value: T, ttlMs: number | null = null): void {
  const envelope: CacheEnvelope<T> = {
    value,
    expiresAt: ttlMs !== null ? Date.now() + ttlMs : null,
  }
  localStorage.setItem(key, JSON.stringify(envelope))
}

function remove(key: string): void {
  localStorage.removeItem(key)
}

export const CacheService = { read, readStale, write, remove }
