export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('es-CR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
