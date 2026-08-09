import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <header className="border-b border-gray-200 dark:border-gray-800">
      <nav className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-lg font-semibold">
          LasDosCaras
        </Link>

        {isAuthenticated ? (
          <div className="flex items-center gap-4 text-sm">
            <span>{user?.name}</span>
            <button type="button" onClick={handleLogout} className="underline">
              Cerrar sesión
            </button>
          </div>
        ) : (
          <Link to="/login" className="text-sm underline">
            Iniciar sesión
          </Link>
        )}
      </nav>
    </header>
  )
}
