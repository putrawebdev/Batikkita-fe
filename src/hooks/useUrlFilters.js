import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

/** Filter dan halaman disimpan di alamat URL agar tombol kembali dan tautan bagikan berfungsi. */
export function useUrlFilters() {
  const [params, setParams] = useSearchParams()

  const update = useCallback(
    (changes) => {
      const next = new URLSearchParams(params)
      Object.entries(changes).forEach(([key, value]) => {
        if (value === '' || value == null || (key === 'page' && Number(value) === 1)) next.delete(key)
        else next.set(key, value)
      })
      setParams(next, { replace: true })
    },
    [params, setParams],
  )

  return { params, update }
}
