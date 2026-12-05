/** Short relative time such as "2 min ago"; falls back to the date for anything older than a week. */
export function relativeTime(iso: string, nowMs: number = Date.now()): string {
  const seconds = Math.round((nowMs - Date.parse(iso)) / 1000)
  if (Number.isNaN(seconds)) {
    return ''
  }
  if (seconds < 60) {
    return 'just now'
  }
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) {
    return `${minutes} min ago`
  }
  const hours = Math.floor(minutes / 60)
  if (hours < 24) {
    return `${hours} h ago`
  }
  const days = Math.floor(hours / 24)
  if (days < 7) {
    return `${days} d ago`
  }
  return new Date(iso).toLocaleDateString()
}
