import axios from 'axios'

const backendOrigin = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

// Gunakan backendOrigin untuk membuat instance axios dengan pengaturan yang sesuai
export const api = axios.create({
  baseURL: `${backendOrigin}/api/v1`,
  withCredentials: true,
  withXSRFToken: true,
  headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
})

export async function ensureCsrf() {
  await axios.get(`${backendOrigin}/sanctum/csrf-cookie`, {
    withCredentials: true,
  })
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
