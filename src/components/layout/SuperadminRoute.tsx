import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

// Protege las rutas de /admin/*: requiere sesion y rol SUPERADMIN.
// Si no hay sesion, va a login. Si hay sesion pero el rol no alcanza,
// nunca redirige a login (puede estar autenticado sin el rol correcto):
// se muestra un mensaje de acceso denegado (403) en su lugar.
export function SuperadminRoute() {
  const { isAuthenticated, user } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (user?.role !== 'SUPERADMIN') {
    return (
      <div role="alert" className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-xl font-semibold">Acceso denegado</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          No tenés permisos para ver esta sección.
        </p>
      </div>
    )
  }

  return <Outlet />
}
