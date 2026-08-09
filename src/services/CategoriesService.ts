import { request } from './httpClient'
import type { Category } from '../models'

function list() {
  return request<{ categories: Category[] }>('/categories', { method: 'GET' })
}

export const CategoriesService = { list }
