const YOUTUBE_HOSTS = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be']

export function getYoutubeEmbedUrl(url: string): string | null {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return null
  }

  if (!YOUTUBE_HOSTS.includes(parsed.hostname)) return null

  let videoId: string | null = null
  if (parsed.hostname === 'youtu.be') {
    videoId = parsed.pathname.slice(1)
  } else if (parsed.pathname === '/watch') {
    videoId = parsed.searchParams.get('v')
  } else if (parsed.pathname.startsWith('/embed/')) {
    videoId = parsed.pathname.replace('/embed/', '')
  } else if (parsed.pathname.startsWith('/shorts/')) {
    videoId = parsed.pathname.replace('/shorts/', '')
  }

  if (!videoId) return null
  return `https://www.youtube.com/embed/${videoId}`
}
