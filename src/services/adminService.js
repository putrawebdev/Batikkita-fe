import { api } from './api'

const paths = {
  motifs: 'motifs',
  materials: 'learning-materials',
  tutorials: 'tutorials',
  quizzes: 'quizzes',
  templates: 'coloring-templates',
}

export async function getAdminDashboard(signal) {
  const { data } = await api.get('/admin/dashboard', { signal })
  return data.data
}

export async function listAdminResources(type, params = {}, signal) {
  const { data } = await api.get(`/admin/${paths[type]}`, { params, signal })
  return data
}

export async function getAdminResource(type, id, signal) {
  const { data } = await api.get(`/admin/${paths[type]}/${id}`, { signal })
  return data.data
}

export async function createAdminResource(type, payload) {
  const { data } = await api.post(`/admin/${paths[type]}`, payload)
  return data.data
}

export async function updateAdminResource(type, id, payload) {
  const { data } = await api.put(`/admin/${paths[type]}/${id}`, payload)
  return data.data
}

export async function deleteAdminResource(type, id) {
  await api.delete(`/admin/${paths[type]}/${id}`)
}

export async function setAdminResourceStatus(type, id, status) {
  const { data } = await api.patch(`/admin/${paths[type]}/${id}/status`, { status })
  return data.data
}

export async function uploadAdminFile(url, field, file) {
  const form = new FormData()
  form.append(field, file)
  const { data } = await api.post(url, form)
  return data.data
}

export async function uploadInlineAdminImage(file) {
  const uploaded = await uploadAdminFile('/admin/uploads/image', 'image', file)
  return uploaded.url
}

export async function uploadMotifImage(id, file, isPrimary = false) {
  const form = new FormData()
  form.append('image', file)
  form.append('is_primary', isPrimary ? '1' : '0')
  const { data } = await api.post(`/admin/motifs/${id}/images`, form)
  return data.data
}

export async function setMotifPrimaryImage(id, imageId) {
  const { data } = await api.post(`/admin/motifs/${id}/images/${imageId}/primary`)
  return data.data
}

export async function removeMotifImage(id, imageId) {
  const { data } = await api.delete(`/admin/motifs/${id}/images/${imageId}`)
  return data.data
}

export async function listAdminUsers(params = {}, signal) {
  const { data } = await api.get('/admin/users', { params, signal })
  return data
}

export async function getAdminUser(id, signal) {
  const { data } = await api.get(`/admin/users/${id}`, { signal })
  return data.data
}

export async function updateAdminUser(id, payload) {
  const { data } = await api.patch(`/admin/users/${id}`, payload)
  return data.data
}

export async function listAdminGallery(params = {}, signal) {
  const { data } = await api.get('/admin/gallery', { params, signal })
  return data
}

export async function moderateArtwork(id, action) {
  if (action === 'delete') {
    await api.delete(`/admin/gallery/${id}`)
    return null
  }
  const { data } = await api.post(`/admin/gallery/${id}/${action}`)
  return data.data
}

export async function getAdminSettings(signal) {
  const { data } = await api.get('/admin/settings', { signal })
  return data.data
}

export async function saveAdminSettings(payload) {
  const { data } = await api.put('/admin/settings', payload)
  return data.data
}

export async function saveAdminLogo(file) {
  return uploadAdminFile('/admin/settings/logo', 'logo', file)
}

export async function removeAdminLogo() {
  const { data } = await api.delete('/admin/settings/logo')
  return data.data
}

export async function getAdminCategories(type, signal) {
  const endpoint = type === 'materials' ? 'learning-categories' : 'quiz-categories'
  const { data } = await api.get(`/admin/${endpoint}`, { signal })
  return data.data
}
