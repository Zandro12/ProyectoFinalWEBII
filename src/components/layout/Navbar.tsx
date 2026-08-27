import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useTheme } from '../../hooks/useTheme'
import { useCategories } from '../../hooks/useCategories'

const SEARCH_DEBOUNCE_MS = 300

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const categories = useCategories()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const categoriesRef = useRef<HTMLDetailsElement>(null)
  const adminRef = useRef<HTMLDetailsElement>(null)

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
        <div className="flex items-center gap-3">
          <Link to="/" className="text-lg font-semibold">
            LasDosCaras
          </Link>

          <details ref={categoriesRef} className="relative">
            <summary className="cursor-pointer list-none rounded-lg px-2 py-1 text-sm text-gray-600 hover:bg-gray-100 [&::-webkit-details-marker]:hidden dark:text-gray-300 dark:hover:bg-gray-800">
              Categorías
            </summary>
            <div className="absolute z-10 mt-1 w-48 rounded-lg border border-gray-200 bg-white p-1 shadow-lg dark:border-gray-800 dark:bg-gray-900">
              {categories.length === 0 && (
                <p className="px-2 py-1 text-xs text-gray-500 dark:text-gray-400">Cargando…</p>
              )}
              {categories.map((category) => (
                <Link
                  key={category.id}
                  to={`/categories/${category.id}`}
                  onClick={() => categoriesRef.current?.removeAttribute('open')}
                  className="block rounded px-2 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </details>
        </div>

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
              <Link to="/views/new" className="underline">
                Nueva publicación
              </Link>
              <Link to="/profile" className="underline">
                Mi perfil
              </Link>
              {user?.role === 'SUPERADMIN' && (
                <details ref={adminRef} className="relative">
                  <summary className="cursor-pointer list-none rounded-lg px-2 py-1 text-sm text-gray-600 hover:bg-gray-100 [&::-webkit-details-marker]:hidden dark:text-gray-300 dark:hover:bg-gray-800">
                    Admin
                  </summary>
                  <div className="absolute right-0 z-10 mt-1 w-48 rounded-lg border border-gray-200 bg-white p-1 shadow-lg dark:border-gray-800 dark:bg-gray-900">
                    <Link
                      to="/admin/users"
                      onClick={() => adminRef.current?.removeAttribute('open')}
                      className="block rounded px-2 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                      Usuarios
                    </Link>
                    <Link
                      to="/admin/categories"
                      onClick={() => adminRef.current?.removeAttribute('open')}
                      className="block rounded px-2 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                      Categorías
                    </Link>
                    <Link
                      to="/admin/moderation"
                      onClick={() => adminRef.current?.removeAttribute('open')}
                      className="block rounded px-2 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                      Moderación
                    </Link>
                  </div>
                </details>
              )}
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
