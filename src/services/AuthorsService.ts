import { request } from './httpClient'
import type { AuthorResponse } from '../models'

function getById(id: string) {
  return request<AuthorResponse>(`/authors/${id}`, { method: 'GET' })
}

export const AuthorsService = { getById }
