import { request } from './httpClient'
import type { FavoriteResponse, ListFavoriteIdsResponse } from '../models'

function add(viewId: string, token: string) {
  return request<FavoriteResponse>(`/views/${viewId}/favorite`, { method: 'POST', token })
}

function remove(viewId: string, token: string) {
  return request<FavoriteResponse>(`/views/${viewId}/favorite`, { method: 'DELETE', token })
}

function listIds(token: string) {
  return request<ListFavoriteIdsResponse>('/users/me/favorites', { method: 'GET', token })
}

export const FavoritesService = { add, remove, listIds }
