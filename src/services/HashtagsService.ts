import { request } from './httpClient'
import type { Hashtag } from '../models'

function list(q?: string) {
  const query = q ? `?q=${encodeURIComponent(q)}` : ''
  return request<{ hashtags: Hashtag[] }>(`/hashtags${query}`, { method: 'GET' })
}

export const HashtagsService = { list }
