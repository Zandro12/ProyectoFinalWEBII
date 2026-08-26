import { Outlet } from 'react-router-dom'
import { Navbar } from './Navbar'
import { useOnlineStatus } from '../../hooks/useOnlineStatus'

export function Layout() {
  const isOnline = useOnlineStatus()

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      {!isOnline && (
        <p
          role="status"
          className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-300"
        >
          Sin conexión — mostrando información guardada. Se reconectará automáticamente.
        </p>
      )}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
