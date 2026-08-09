interface CacheEnvelope<T> {
  value: T
  expiresAt: number | null
}

function read<T>(key: string): T | null {
  const raw = localStorage.getItem(key)
  if (!raw) return null

  try {
    const envelope = JSON.parse(raw) as CacheEnvelope<T>
    if (envelope.expiresAt !== null && Date.now() > envelope.expiresAt) {
      localStorage.removeItem(key)
      return null
    }
    return envelope.value
  } catch {
    localStorage.removeItem(key)
    return null
  }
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

export const CacheService = { read, write, remove }
