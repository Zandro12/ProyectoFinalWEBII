import { Skeleton } from './Skeleton'

export function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div
      role="status"
      aria-label="Cargando tabla"
      className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800"
    >
      <div className="divide-y divide-gray-200 dark:divide-gray-800">
        {Array.from({ length: rows }, (_, row) => (
          <div key={row} className="flex items-center gap-6 px-4 py-3">
            {Array.from({ length: cols }, (_, col) => (
              <Skeleton key={col} className={`h-4 ${col === 0 ? 'w-1/4' : 'flex-1'}`} />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
