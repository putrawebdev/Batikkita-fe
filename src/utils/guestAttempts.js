// Hasil quiz yang dikerjakan sebagai tamu disimpan sementara di tab ini,
// lalu ditautkan ke akun begitu pengguna masuk atau mendaftar.
const KEY = 'bk-guest-attempts'

export function getGuestAttempts() {
  try {
    const list = JSON.parse(sessionStorage.getItem(KEY) || '[]')
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

export function addGuestAttempt(uuid) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify([...new Set([...getGuestAttempts(), uuid])]))
  } catch {
    /* penyimpanan dinonaktifkan */
  }
}

export function clearGuestAttempts() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* abaikan */
  }
}
