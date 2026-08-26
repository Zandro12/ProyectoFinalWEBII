import type { ApiErrorBody } from '../models'
import { ApiClientError } from './ApiClientError'

const API_URL = import.meta.env.VITE_API_URL

let unauthorizedHandler: (() => void) | null = null

// AuthProvider se suscribe con esto al montar. Cuando una llamada
// autenticada (con token) responde 401, la sesion ya no es valida en el
// servidor (expiro o se revoco): hay que cerrarla y mandar a /login sin que
// cada pantalla tenga que chequear el status a mano.
export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  token?: string | null
  headers?: Record<string, string>
}

const GET_RETRY_DELAY_MS = 500

async function fetchOnce(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init)
  } catch {
    throw new ApiClientError(0, 'No se pudo conectar con el servidor. Verifica tu conexion.')
  }
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token, headers = {} } = options

  // Sin conexion, ni siquiera vale la pena intentar una escritura: el
  // enunciado pide un error especifico para este caso en vez de dejar que
  // fetch falle solo (las lecturas si se intentan, para poder mostrar datos
  // cacheados cuando corresponda).
  if (method !== 'GET' && typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new ApiClientError(0, 'No es posible realizar esta acción sin conexión al servidor.')
  }

  const finalHeaders: Record<string, string> = { ...headers }
  if (body !== undefined) {
    finalHeaders['Content-Type'] = 'application/json'
  }
  if (token) {
    finalHeaders.Authorization = `Bearer ${token}`
  }

  const init: RequestInit = {
    method,
    headers: finalHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  }
  const url = `${API_URL}${path}`

  let response: Response
  try {
    response = await fetchOnce(url, init)
  } catch (err) {
    // Al menos un reintento automatico para GET fallidos por error de red,
    // antes de mostrarle el error al usuario.
    if (method !== 'GET') throw err
    await wait(GET_RETRY_DELAY_MS)
    response = await fetchOnce(url, init)
  }

  const isJson = response.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await response.json() : undefined

  if (!response.ok) {
    // Solo dispara el logout global si la llamada iba autenticada: un 401
    // de /auth/login por credenciales invalidas nunca llevo token, asi que
    // no debe confundirse con una sesion vencida.
    if (response.status === 401 && token) {
      unauthorizedHandler?.()
    }

    const errorBody = data as ApiErrorBody | undefined
    throw new ApiClientError(
      response.status,
      errorBody?.error ?? 'Ocurrio un error inesperado.',
      errorBody?.details,
    )
  }

  return data as T
}
