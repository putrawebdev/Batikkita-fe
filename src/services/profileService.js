import { api } from './api'

export async function updateProfile(payload) {
  const { data } = await api.put('/profile', payload)
  return data.data
}

export async function updatePassword(payload) {
  const { data } = await api.put('/profile/password', payload)
  return data
}

export async function updateProfilePhoto(file) {
  const form = new FormData()
  form.append('photo', file)
  const { data } = await api.post('/profile/photo', form)
  return data.data
}

export async function removeProfilePhoto() {
  const { data } = await api.delete('/profile/photo')
  return data.data
}
