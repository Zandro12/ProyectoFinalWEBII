import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useTheme } from '../../hooks/useTheme'

const SEARCH_DEBOUNCE_MS = 300

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  function handleLogout() {
    logout()
    navigate('/login')
  }

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    const trimmed = query.trim()
    if (!trimmed) return

    debounceRef.current = setTimeout(() => {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`)
    }, SEARCH_DEBOUNCE_MS)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query])

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter') return
    const trimmed = query.trim()
    if (!trimmed) return
    if (debounceRef.current) clearTimeout(debounceRef.current)
    navigate(`/search?q=${encodeURIComponent(trimmed)}`)
  }

  return (
    <header className="border-b border-gray-200 dark:border-gray-800">
      <nav className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="text-lg font-semibold">
          LasDosCaras
        </Link>

        <input
          type="search"
          aria-label="Buscar publicaciones"
          placeholder="Buscar…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full max-w-xs rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        />

        <div className="flex items-center gap-4 text-sm">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="rounded-lg border border-gray-300 px-2 py-1 dark:border-gray-700"
          >
            <span aria-hidden="true">{theme === 'dark' ? '☀️' : '🌙'}</span>
          </button>

          {isAuthenticated ? (
            <>
              <span>{user?.name}</span>
              <button type="button" onClick={handleLogout} className="underline">
                Cerrar sesión
              </button>
            </>
          ) : (
            <Link to="/login" className="underline">
              Iniciar sesión
            </Link>
          )}
        </div>
      </nav>
    </header>
  )
}
