import type { ApiErrorBody } from '../models'
import { ApiClientError } from './ApiClientError'

const API_URL = import.meta.env.VITE_API_URL

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  token?: string | null
  headers?: Record<string, string>
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token, headers = {} } = options

  const finalHeaders: Record<string, string> = { ...headers }
  if (body !== undefined) {
    finalHeaders['Content-Type'] = 'application/json'
  }
  if (token) {
    finalHeaders.Authorization = `Bearer ${token}`
  }

  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: finalHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiClientError(0, 'No se pudo conectar con el servidor. Verifica tu conexion.')
  }

  const isJson = response.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await response.json() : undefined

  if (!response.ok) {
    const errorBody = data as ApiErrorBody | undefined
    throw new ApiClientError(
      response.status,
      errorBody?.error ?? 'Ocurrio un error inesperado.',
      errorBody?.details,
    )
  }

  return data as T
}
