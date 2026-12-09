import { api } from './api'

export const createArtwork = (payload) => api.post('/artworks', payload).then((r) => r.data.data)
export const updateArtwork = (id, payload) => api.put(`/artworks/${id}`, payload).then((r) => r.data.data)
export const getArtwork = (id, signal) => api.get(`/artworks/${id}`, { signal }).then((r) => r.data.data)
