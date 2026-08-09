import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AuthService } from '../services/AuthService'
import { ApiClientError } from '../services/ApiClientError'

type Status = 'idle' | 'submitting' | 'success' | 'error'

function activateErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    if (/already active/i.test(error.message)) {
      return 'Esta cuenta ya estaba activada. Podés iniciar sesión.'
    }
    if (/invalid activation token/i.test(error.message)) {
      return 'El enlace de activación no es válido.'
    }
    return error.message
  }
  return 'Ocurrió un error inesperado. Intentá de nuevo.'
}

export function Activate() {
  const { token } = useParams<{ token: string }>()
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState<string | null>(null)

  async function handleActivate() {
    if (!token || status === 'submitting') return

    setStatus('submitting')
    setError(null)
    try {
      await AuthService.activate(token)
      setStatus('success')
    } catch (err) {
      setError(activateErrorMessage(err))
      setStatus('error')
    }
  }

  if (!token) {
    return <p role="alert">Falta el token de activación en el enlace.</p>
  }

  return (
    <div className="mx-auto max-w-sm text-center">
      <h1 className="mb-4 text-2xl font-semibold">Activá tu cuenta</h1>

      {status === 'success' ? (
        <>
          <p className="mb-4">Tu cuenta quedó activada.</p>
          <Link to="/login" className="underline">
            Ir a iniciar sesión
          </Link>
        </>
      ) : (
        <>
          <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
            Hacé clic para activar tu cuenta con el enlace que recibiste al registrarte.
          </p>
          <button
            type="button"
            onClick={handleActivate}
            disabled={status === 'submitting'}
            className="rounded bg-black px-4 py-2 text-white disabled:opacity-50 dark:bg-white dark:text-black"
          >
            {status === 'submitting' ? 'Activando…' : 'Activar cuenta'}
          </button>
          {error && (
            <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
        </>
      )}
    </div>
  )
}
