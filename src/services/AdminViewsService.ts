import { request } from './httpClient'
import type { ListAdminViewsParams, ListAdminViewsResponse, ViewStatusResponse } from '../models'

function buildQuery(params: ListAdminViewsParams): string {
  const search = new URLSearchParams()
  if (params.status) search.set('status', params.status)
  if (params.page) search.set('page', String(params.page))
  if (params.limit) search.set('limit', String(params.limit))
  const query = search.toString()
  return query ? `?${query}` : ''
}

function list(params: ListAdminViewsParams = {}, token: string) {
  return request<ListAdminViewsResponse>(`/admin/views${buildQuery(params)}`, { method: 'GET', token })
}

function unpublish(id: string, token: string) {
  return request<ViewStatusResponse>(`/views/${id}/unpublish`, { method: 'PATCH', token })
}

function publish(id: string, token: string) {
  return request<ViewStatusResponse>(`/views/${id}/publish`, { method: 'PATCH', token })
}

export const AdminViewsService = { list, unpublish, publish }
