import { request } from './httpClient'
import type { Category } from '../models'

function list() {
  return request<{ categories: Category[] }>('/categories', { method: 'GET' })
}

function getById(id: string) {
  return request<{ category: Category }>(`/categories/${id}`, { method: 'GET' })
}

export const CategoriesService = { list, getById }
