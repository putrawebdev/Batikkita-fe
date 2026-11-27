import { useEffect, useState } from 'react'
import { useDebounce } from './useDebounce'

/** Kotak pencarian: nilai di URL baru berubah setelah pengguna berhenti mengetik. */
export function useSearchInput(urlValue, commit, delay = 400) {
  const [text, setText] = useState(urlValue)
  const debounced = useDebounce(text, delay)

  useEffect(() => {
    if (debounced !== urlValue) commit(debounced)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced])

  // Perubahan dari luar (misalnya tombol kembali) disalin ke kotak, tanpa menimpa ketikan yang sedang berjalan
  useEffect(() => {
    if (urlValue !== debounced) setText(urlValue)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlValue])

  return [text, setText]
}
