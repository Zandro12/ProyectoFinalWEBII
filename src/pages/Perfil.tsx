import { useState } from 'react'

type Tab = 'datos' | 'publicaciones' | 'favoritos' | 'historial'

const TABS: { key: Tab; label: string }[] = [
  { key: 'datos', label: 'Datos' },
  { key: 'publicaciones', label: 'Mis Publicaciones' },
  { key: 'favoritos', label: 'Mis Favoritos' },
  { key: 'historial', label: 'Historial' },
]

export function Perfil() {
  const [activeTab, setActiveTab] = useState<Tab>('datos')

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

      {activeTab === 'datos' && <p className="text-sm text-gray-500 dark:text-gray-400">Próximamente…</p>}
      {activeTab === 'publicaciones' && <p className="text-sm text-gray-500 dark:text-gray-400">Próximamente…</p>}
      {activeTab === 'favoritos' && <p className="text-sm text-gray-500 dark:text-gray-400">Próximamente…</p>}
      {activeTab === 'historial' && <p className="text-sm text-gray-500 dark:text-gray-400">Próximamente…</p>}
    </div>
  )
}
