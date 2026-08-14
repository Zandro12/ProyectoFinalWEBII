import { request } from './httpClient'
import type { AdminCategoryResponse, CreateCategoryInput, ListAdminCategoriesResponse } from '../models'

function list(token: string) {
  return request<ListAdminCategoriesResponse>('/admin/categories', { method: 'GET', token })
}

function create(input: CreateCategoryInput, token: string) {
  return request<AdminCategoryResponse>('/admin/categories', { method: 'POST', body: input, token })
}

function update(id: string, input: CreateCategoryInput, token: string) {
  return request<AdminCategoryResponse>(`/admin/categories/${id}`, { method: 'PUT', body: input, token })
}

function remove(id: string, token: string) {
  return request<void>(`/admin/categories/${id}`, { method: 'DELETE', token })
}

export const AdminCategoriesService = { list, create, update, remove }
