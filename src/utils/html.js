import DOMPurify from 'dompurify'

/**
 * Bersihkan HTML artikel (server juga sudah membersihkan) dan buat daftar isi dari subjudul.
 * @returns {{ html: string, toc: {id: string, text: string, level: 2|3}[] }}
 */
export function prepareArticle(html) {
  const clean = DOMPurify.sanitize(html || '', { ADD_ATTR: ['target'], FORBID_TAGS: ['style'] })
  const doc = new DOMParser().parseFromString(`<div id="root">${clean}</div>`, 'text/html')
  const root = doc.getElementById('root')

  const toc = []
  root.querySelectorAll('h2, h3').forEach((h, i) => {
    const id = `bagian-${i + 1}`
    h.id = id
    toc.push({ id, text: h.textContent.trim(), level: h.tagName === 'H2' ? 2 : 3 })
  })
  root.querySelectorAll('a[target="_blank"]').forEach((a) => a.setAttribute('rel', 'noopener noreferrer'))

  return { html: root.innerHTML, toc }
}
