export function getErrorMessage(error, fallback = 'Terjadi kesalahan. Silakan coba lagi.') {
  const res = error?.response
  if (!res) return 'Tidak dapat terhubung ke server. Pastikan backend berjalan.'
  if (res.status === 429) return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.'
  return res.data?.message || fallback
}

/** Ubah errors validasi Laravel menjadi { namaField: 'pesan pertama' }. */
export function getFieldErrors(error) {
  const errors = error?.response?.data?.errors || {}
  return Object.fromEntries(
    Object.entries(errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]),
  )
}
