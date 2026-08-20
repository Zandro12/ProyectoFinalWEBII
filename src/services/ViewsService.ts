import { request } from './httpClient'
import type {
  CreateViewInput,
  ListViewsParams,
  ListViewsResponse,
  PoliticalView,
  ReactionResult,
  SearchResponse,
  UpdateViewInput,
} from '../models'

function buildQuery(params: ListViewsParams): string {
  const search = new URLSearchParams()
  if (params.category) search.set('category', params.category)
  if (params.hashtag) search.set('hashtag', params.hashtag)
  if (params.sort) search.set('sort', params.sort)
  if (params.page) search.set('page', String(params.page))
  if (params.limit) search.set('limit', String(params.limit))
  if (params.autorId) search.set('autorId', params.autorId)
  if (params.autor) search.set('autor', params.autor)
  const query = search.toString()
  return query ? `?${query}` : ''
}

function list(params: ListViewsParams = {}, token?: string | null) {
  return request<ListViewsResponse>(`/views${buildQuery(params)}`, { method: 'GET', token })
}

function getById(id: string, token?: string | null) {
  return request<{ view: PoliticalView }>(`/views/${id}`, { method: 'GET', token })
}

function react(viewId: string, side: 'a' | 'b', type: 'like' | 'dislike', token: string) {
  return request<ReactionResult>(`/views/${viewId}/sides/${side}/${type}`, { method: 'POST', token })
}

function search(q: string, token?: string | null) {
  // El API no pagina la busqueda (siempre trae hasta 20 vistas, sin page/limit).
  const query = new URLSearchParams({ q })
  return request<SearchResponse>(`/search?${query.toString()}`, { method: 'GET', token })
}

function create(input: CreateViewInput, token: string) {
  return request<{ view: PoliticalView }>('/views', { method: 'POST', body: input, token })
}

function update(id: string, input: UpdateViewInput, token: string) {
  return request<{ view: PoliticalView }>(`/views/${id}`, { method: 'PUT', body: input, token })
}

export const ViewsService = { list, getById, react, search, create, update }
