import { useCallback, useState } from 'react'

const LIMIT = 100

/**
 * Riwayat pewarnaan dengan undo/redo.
 * `colors` hanya berisi area yang diubah: { 'region-3': '#A66A3F', ... }.
 * Area yang tidak ada di sini memakai warna bawaan template.
 */
export function useColorHistory() {
  const [state, setState] = useState({ past: [], present: {}, future: [] })

  const push = (s, next) => ({ past: [...s.past, s.present].slice(-LIMIT), present: next, future: [] })

  const paint = useCallback((id, color) => {
    setState((s) => (s.present[id] === color ? s : push(s, { ...s.present, [id]: color })))
  }, [])

  const erase = useCallback((id) => {
    setState((s) => {
      if (!(id in s.present)) return s
      const next = { ...s.present }
      delete next[id]
      return push(s, next)
    })
  }, [])

  const undo = useCallback(() => {
    setState((s) => {
      if (!s.past.length) return s
      const past = s.past.slice(0, -1)
      return { past, present: s.past[s.past.length - 1], future: [s.present, ...s.future] }
    })
  }, [])

  const redo = useCallback(() => {
    setState((s) => {
      if (!s.future.length) return s
      const [present, ...future] = s.future
      return { past: [...s.past, s.present], present, future }
    })
  }, [])

  /** Kembalikan semua warna ke bawaan. Masih bisa di-undo. */
  const reset = useCallback(() => {
    setState((s) => (Object.keys(s.present).length ? push(s, {}) : s))
  }, [])

  /** Muat warna dari karya tersimpan atau draf; riwayat dimulai dari awal. */
  const load = useCallback((map) => setState({ past: [], present: map || {}, future: [] }), [])

  return {
    colors: state.present,
    paint,
    erase,
    undo,
    redo,
    reset,
    load,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
  }
}
