import { api } from './api'

export const listMaterials = (params = {}, signal) =>
  api.get('/learning-materials', { params, signal }).then((r) => r.data)

export const listLearningCategories = (signal) =>
  api.get('/learning-categories', { signal }).then((r) => r.data.data)

export const getMaterial = (slug, signal) =>
  api.get(`/learning-materials/${slug}`, { signal }).then((r) => r.data.data)

/** Tanpa payload: hanya mencatat materi dibaca. Dengan { completed }: tandai selesai atau batalkan. Butuh login. */
export const updateProgress = (slug, payload = {}) =>
  api.post(`/learning-materials/${slug}/progress`, payload).then((r) => r.data.data)
