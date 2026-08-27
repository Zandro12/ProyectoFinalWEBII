import { ViewCardSkeleton } from './ViewCardSkeleton'

export function ViewCardSkeletonGrid({ count = 4 }: { count?: number }) {
  return (
    <div role="status" aria-label="Cargando publicaciones" className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {Array.from({ length: count }, (_, i) => (
        <ViewCardSkeleton key={i} />
      ))}
    </div>
  )
}
