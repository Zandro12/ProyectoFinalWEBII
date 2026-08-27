import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="text-xl font-semibold">Página no encontrada</h1>
      <p className="mt-2 text-gray-600 dark:text-gray-400">La página que buscás no existe o fue movida.</p>
      <Link
        to="/"
        className="mt-5 inline-block rounded-lg bg-gradient-to-r from-fuchsia-600 to-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
      >
        Volver al tablero
      </Link>
    </div>
  )
}
