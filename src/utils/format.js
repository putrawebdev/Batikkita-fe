export function formatDate(iso) {
  if (!iso) return ''
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso))
}

/** Ubah tautan video menjadi alamat sematan yang aman. Mengembalikan { type, src } atau null. */
export function toEmbed(url) {
  if (!url) return null
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\./, '')
    if (host === 'youtu.be') return { type: 'iframe', src: `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}` }
    if (host.endsWith('youtube.com')) {
      const id = u.searchParams.get('v') || (u.pathname.startsWith('/embed/') ? u.pathname.split('/')[2] : null)
      if (id) return { type: 'iframe', src: `https://www.youtube-nocookie.com/embed/${id}` }
    }
    if (host === 'vimeo.com' && /^\/\d+/.test(u.pathname)) return { type: 'iframe', src: `https://player.vimeo.com/video/${u.pathname.split('/')[1]}` }
    if (/\.(mp4|webm)$/i.test(u.pathname)) return { type: 'video', src: url }
  } catch {
    /* URL tidak valid */
  }
  return null
}
