import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { AccessDenied } from '../common/AccessDenied'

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
    return <AccessDenied />
  }

  return <Outlet />
}
