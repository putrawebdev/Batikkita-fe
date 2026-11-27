import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'

const MIN_SCALE = 0.5
const MAX_SCALE = 8
const DRAG_THRESHOLD = 6 // piksel; di bawah ini dianggap ketukan (mewarnai), di atasnya menggeser
const clamp = (v) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, v))

/**
 * Kanvas SVG: klik/ketuk area untuk mewarnai, geser untuk memindahkan, roda mouse atau cubit untuk zoom.
 * Warna diterapkan langsung ke elemen SVG agar tetap ringan, dan area tetap bisa diklik saat di-zoom.
 */
const ColoringCanvas = forwardRef(function ColoringCanvas(
  { markup, regions, colors, tool, onPaint, onScale, label },
  ref,
) {
  const viewportRef = useRef(null)
  const innerRef = useRef(null)
  const elements = useRef(new Map())
  const pointers = useRef(new Map())
  const gesture = useRef(null)
  const moved = useRef(false) // pengguna sudah zoom/geser: jangan pas-kan ulang otomatis saat ukuran berubah

  const [size, setSize] = useState({ w: 0, h: 0 })
  const [view, setView] = useState({ scale: 1, x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)

  const viewRef = useRef(view)
  viewRef.current = view

  const base = Math.max(0, Math.min(size.w, size.h) - 32)

  const fit = useCallback(() => {
    moved.current = false
    setView({ scale: 1, x: (size.w - base) / 2, y: (size.h - base) / 2 })
  }, [size.w, size.h, base])

  // Ukuran area kerja
  useEffect(() => {
    const node = viewportRef.current
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSize({ w: width, h: height })
    })
    ro.observe(node)
    return () => ro.disconnect()
  }, [])

  // Pas-kan otomatis selama pengguna belum menggeser/zoom
  useEffect(() => {
    if (size.w && !moved.current) fit()
  }, [size.w, size.h, fit])

  useEffect(() => {
    onScale?.(view.scale)
  }, [view.scale, onScale])

  // Daftar elemen area (dibuat ulang saat SVG berganti)
  useEffect(() => {
    const map = new Map()
    regions.forEach(({ id }) => {
      const el = innerRef.current?.querySelector(`#${CSS.escape(id)}`)
      if (el) map.set(id, el)
    })
    elements.current = map
  }, [markup, regions])

  // Terapkan warna
  useEffect(() => {
    regions.forEach(({ id, fill }) => {
      elements.current.get(id)?.setAttribute('fill', colors[id] ?? fill)
    })
  }, [markup, regions, colors])

  const zoomAt = useCallback((factor, cx, cy) => {
    const v = viewRef.current
    const scale = clamp(v.scale * factor)
    const k = scale / v.scale
    moved.current = true
    setView({ scale, x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k })
  }, [])

  useImperativeHandle(ref, () => ({
    zoomIn: () => zoomAt(1.25, size.w / 2, size.h / 2),
    zoomOut: () => zoomAt(0.8, size.w / 2, size.h / 2),
    fit,
    getSvg: () => innerRef.current?.querySelector('svg'),
  }), [zoomAt, fit, size.w, size.h])

  // Roda mouse = zoom di sekitar kursor (harus non-pasif agar halaman tidak ikut tergulir)
  useEffect(() => {
    const node = viewportRef.current
    const onWheel = (e) => {
      e.preventDefault()
      const rect = node.getBoundingClientRect()
      zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - rect.left, e.clientY - rect.top)
    }
    node.addEventListener('wheel', onWheel, { passive: false })
    return () => node.removeEventListener('wheel', onWheel)
  }, [zoomAt])

  function onPointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    viewportRef.current.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })

    if (pointers.current.size === 1) {
      const v = viewRef.current
      gesture.current = { type: 'single', startX: e.clientX, startY: e.clientY, ox: v.x, oy: v.y, moved: false, target: e.target }
    } else if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      gesture.current = {
        type: 'pinch',
        dist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
        start: viewRef.current,
        moved: true,
      }
      setDragging(true)
    }
  }

  function onPointerMove(e) {
    if (!pointers.current.has(e.pointerId)) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const g = gesture.current
    if (!g) return

    if (g.type === 'pinch' && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()]
      const dist = Math.hypot(a.x - b.x, a.y - b.y)
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
      const rect = viewportRef.current.getBoundingClientRect()
      const scale = clamp(g.start.scale * (dist / g.dist))
      const k = scale / g.start.scale
      const cx = g.mid.x - rect.left
      const cy = g.mid.y - rect.top
      moved.current = true
      setView({
        scale,
        x: cx - (cx - g.start.x) * k + (mid.x - g.mid.x),
        y: cy - (cy - g.start.y) * k + (mid.y - g.mid.y),
      })
      return
    }

    if (g.type === 'single') {
      const dx = e.clientX - g.startX
      const dy = e.clientY - g.startY
      if (!g.moved && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
        g.moved = true
        setDragging(true)
      }
      if (g.moved) {
        moved.current = true
        setView((v) => ({ ...v, x: g.ox + dx, y: g.oy + dy }))
      }
    }
  }

  function onPointerUp(e) {
    const g = gesture.current
    pointers.current.delete(e.pointerId)

    // Ketukan singkat tanpa geser = mewarnai (kecuali alat Geser)
    if (g?.type === 'single' && !g.moved && e.type === 'pointerup' && tool !== 'pan') {
      const el = g.target?.closest?.('[id^="region-"]')
      if (el && innerRef.current?.contains(el) && elements.current.has(el.id)) onPaint(el.id)
    }

    if (pointers.current.size === 0) {
      gesture.current = null
      setDragging(false)
    } else if (g?.type === 'pinch') {
      // satu jari tersisa: lanjut menggeser tanpa melompat
      const [rest] = [...pointers.current.values()]
      const v = viewRef.current
      gesture.current = { type: 'single', startX: rest.x, startY: rest.y, ox: v.x, oy: v.y, moved: true, target: null }
    }
  }

  const cursor = tool === 'pan' ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : dragging ? 'cursor-grabbing' : 'cursor-default'

  return (
    <div
      ref={viewportRef}
      role="group"
      aria-label={label}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={`studio-viewport tool-${tool} relative h-full w-full touch-none select-none overflow-hidden ${cursor}`}
    >
      <style>{`
        .studio-viewport.tool-fill [id^="region-"], .studio-viewport.tool-erase [id^="region-"] { cursor: pointer; }
        .studio-viewport.tool-fill [id^="region-"]:hover, .studio-viewport.tool-erase [id^="region-"]:hover { filter: brightness(0.93); }
      `}</style>
      <div
        ref={innerRef}
        className="absolute left-0 top-0 border border-line bg-warm shadow-sm"
        style={{
          width: base,
          height: base,
          transformOrigin: '0 0',
          transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.scale})`,
          willChange: 'transform',
        }}
        dangerouslySetInnerHTML={{ __html: markup }}
      />
    </div>
  )
})

export default ColoringCanvas
