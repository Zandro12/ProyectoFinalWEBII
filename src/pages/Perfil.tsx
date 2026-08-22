import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { formatDate } from '../utils/formatDate'

type Tab = 'datos' | 'publicaciones' | 'favoritos' | 'historial'

const TABS: { key: Tab; label: string }[] = [
  { key: 'datos', label: 'Datos' },
  { key: 'publicaciones', label: 'Mis Publicaciones' },
  { key: 'favoritos', label: 'Mis Favoritos' },
  { key: 'historial', label: 'Historial' },
]

const ROLE_LABEL: Record<string, string> = {
  USER: 'Usuario',
  SUPERADMIN: 'Superadmin',
}

export function Perfil() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<Tab>('datos')

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Mi perfil</h1>

      <div className="mb-6 flex gap-1 border-b border-gray-200 dark:border-gray-800">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`border-b-2 px-4 py-2 text-sm font-medium transition ${
              activeTab === tab.key
                ? 'border-fuchsia-600 text-fuchsia-600 dark:text-fuchsia-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'datos' && user && (
        <div className="max-w-sm rounded-xl border border-gray-200 p-5 dark:border-gray-800">
          <dl className="flex flex-col gap-3 text-sm">
            <div>
              <dt className="text-gray-500 dark:text-gray-400">Nombre</dt>
              <dd className="font-medium">{user.name}</dd>
            </div>
            <div>
              <dt className="text-gray-500 dark:text-gray-400">Correo</dt>
              <dd className="font-medium">{user.email}</dd>
            </div>
            <div>
              <dt className="text-gray-500 dark:text-gray-400">Rol</dt>
              <dd className="font-medium">{ROLE_LABEL[user.role] ?? user.role}</dd>
            </div>
            <div>
              <dt className="text-gray-500 dark:text-gray-400">Registrado desde</dt>
              <dd className="font-medium">{formatDate(user.createdAt)}</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-5 rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/50"
          >
            Cerrar sesión
          </button>
        </div>
      )}
      {activeTab === 'publicaciones' && <p className="text-sm text-gray-500 dark:text-gray-400">Próximamente…</p>}
      {activeTab === 'favoritos' && <p className="text-sm text-gray-500 dark:text-gray-400">Próximamente…</p>}
      {activeTab === 'historial' && <p className="text-sm text-gray-500 dark:text-gray-400">Próximamente…</p>}
    </div>
  )
}
