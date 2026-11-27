import axios from 'axios'

// Semua permintaan memakai asal yang sama (Vite meneruskan /api dan /sanctum ke Laravel).
export const api = axios.create({
  baseURL: '/api/v1',
  withCredentials: true,
  withXSRFToken: true,
  headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
})

/** Minta cookie CSRF Sanctum. Wajib sebelum login/register. */
export async function ensureCsrf() {
  await axios.get('/sanctum/csrf-cookie', { withCredentials: true })
}

// Jika token CSRF kedaluwarsa (419), ambil yang baru lalu ulangi permintaan satu kali.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error
    if (response?.status === 419 && config && !config._csrfRetry) {
      config._csrfRetry = true
      await ensureCsrf()
      return api(config)
    }
    return Promise.reject(error)
  },
)
