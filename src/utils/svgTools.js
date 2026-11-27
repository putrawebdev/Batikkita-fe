// Alat untuk template SVG Coloring Studio.
// Backend sudah memvalidasi SVG, tetapi sisi klien tetap membersihkannya sebelum disisipkan ke halaman.

const FORBIDDEN = [
  'script', 'foreignobject', 'iframe', 'object', 'embed', 'use', 'image', 'a', 'style',
  'animate', 'set', 'animatemotion', 'animatetransform', 'audio', 'video',
]
const SHAPES = ['path', 'rect', 'circle', 'ellipse', 'polygon', 'polyline']
const HEX = /^#[0-9A-Fa-f]{6}$/

export const isHex = (value) => typeof value === 'string' && HEX.test(value)

/**
 * Bersihkan dan baca SVG.
 * @returns {{ markup: string, regions: {id: string, fill: string}[], ratio: number } | null}
 */
export function prepareSvg(text) {
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml')
  const svg = doc.documentElement
  if (!svg || doc.querySelector('parsererror') || svg.localName.toLowerCase() !== 'svg') return null

  const clean = (el) => {
    for (const attr of [...el.attributes]) {
      const name = attr.name.toLowerCase()
      const isHref = name === 'href' || name === 'xlink:href'
      if (name.startsWith('on') || (isHref && !attr.value.trim().startsWith('#'))) el.removeAttribute(attr.name)
    }
  }

  clean(svg)
  svg.querySelectorAll('*').forEach((el) => {
    if (FORBIDDEN.includes(el.localName.toLowerCase())) el.remove()
    else clean(el)
  })

  const regions = [...svg.querySelectorAll('[id^="region-"]')]
    .filter((el) => /^region-\d+$/.test(el.id) && SHAPES.includes(el.localName.toLowerCase()))
    .map((el) => ({ id: el.id, fill: el.getAttribute('fill') || '#FFFFFF' }))

  const vb = (svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number)
  const ratio = vb.length === 4 && vb[2] > 0 && vb[3] > 0 ? vb[3] / vb[2] : 1

  svg.setAttribute('width', '100%')
  svg.setAttribute('height', '100%')
  svg.setAttribute('focusable', 'false')

  return { markup: new XMLSerializer().serializeToString(svg), regions, ratio }
}

/** Gambar SVG (dengan warna saat ini) ke canvas PNG. */
export function svgToCanvas(svgEl, width = 1200) {
  return new Promise((resolve, reject) => {
    const vb = (svgEl.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number)
    const ratio = vb.length === 4 && vb[2] > 0 ? vb[3] / vb[2] : 1
    const height = Math.round(width * ratio)

    const clone = svgEl.cloneNode(true)
    clone.setAttribute('width', width)
    clone.setAttribute('height', height)
    if (!clone.getAttribute('xmlns')) clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')

    const xml = new XMLSerializer().serializeToString(clone)
    const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }))
    const img = new Image()

    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#FFFFFF'
      ctx.fillRect(0, 0, width, height)
      ctx.drawImage(img, 0, 0, width, height)
      URL.revokeObjectURL(url)
      resolve(canvas)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Gagal membuat gambar dari motif.'))
    }
    img.src = url
  })
}

export const canvasToDataUrl = (canvas) => canvas.toDataURL('image/png')

export const canvasToBlob = (canvas) =>
  new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Gagal membuat PNG.'))), 'image/png'))

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const safeFilename = (name) =>
  (name || 'karya-batik').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'karya-batik'

/** Representasi stabil untuk membandingkan dua set warna. */
export const snapshot = (colors) =>
  JSON.stringify(Object.entries(colors).sort(([a], [b]) => a.localeCompare(b)))
