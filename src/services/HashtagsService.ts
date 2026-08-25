import { request } from './httpClient'
import { CacheService } from './CacheService'
import { CACHE_KEYS, CACHE_TTL } from './cacheKeys'
import type { Hashtag } from '../models'

type HashtagCache = Record<string, Hashtag[]>

async function list(q?: string): Promise<{ hashtags: Hashtag[] }> {
  const key = q?.trim().toLowerCase() ?? ''
  const cache = CacheService.read<HashtagCache>(CACHE_KEYS.HASHTAGS) ?? {}

  if (key in cache) {
    return { hashtags: cache[key] }
  }

  const query = key ? `?q=${encodeURIComponent(key)}` : ''
  const result = await request<{ hashtags: Hashtag[] }>(`/hashtags${query}`, { method: 'GET' })

  CacheService.write(CACHE_KEYS.HASHTAGS, { ...cache, [key]: result.hashtags }, CACHE_TTL.HASHTAGS)
  return result
}

export const HashtagsService = { list }
