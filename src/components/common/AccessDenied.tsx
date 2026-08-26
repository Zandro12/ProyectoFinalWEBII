export function AccessDenied() {
  return (
    <div role="alert" className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="text-xl font-semibold">Acceso denegado</h1>
      <p className="mt-2 text-gray-600 dark:text-gray-400">No tenés permisos para ver esta sección.</p>
    </div>
  )
}
