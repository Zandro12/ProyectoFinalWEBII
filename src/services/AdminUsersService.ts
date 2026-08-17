import { request } from './httpClient'
import type { AdminUserResponse, ListAdminUsersParams, ListAdminUsersResponse } from '../models'

function buildQuery(params: ListAdminUsersParams): string {
  const search = new URLSearchParams()
  if (params.page) search.set('page', String(params.page))
  if (params.limit) search.set('limit', String(params.limit))
  if (params.search) search.set('search', params.search)
  const query = search.toString()
  return query ? `?${query}` : ''
}

function list(params: ListAdminUsersParams = {}, token: string) {
  return request<ListAdminUsersResponse>(`/admin/users${buildQuery(params)}`, { method: 'GET', token })
}

function ban(id: string, token: string) {
  return request<AdminUserResponse>(`/admin/users/${id}/ban`, { method: 'PATCH', token })
}

function unban(id: string, token: string) {
  return request<AdminUserResponse>(`/admin/users/${id}/unban`, { method: 'PATCH', token })
}

export const AdminUsersService = { list, ban, unban }
