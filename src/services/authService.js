import { api, ensureCsrf } from './api'

export async function me() {
  const { data } = await api.get('/me')
  return data.data
}

export async function login({ email, password, remember }) {
  await ensureCsrf()
  const { data } = await api.post('/login', { email, password, remember: !!remember })
  return data.data
}

export async function register({ name, email, password, password_confirmation }) {
  await ensureCsrf()
  const { data } = await api.post('/register', { name, email, password, password_confirmation })
  return data.data
}

export async function logout() {
  await api.post('/logout')
}
