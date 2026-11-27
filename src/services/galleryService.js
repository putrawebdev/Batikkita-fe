import { api } from './api'

export const listGallery = (params = {}, signal) => api.get('/gallery', { params, signal }).then((r) => r.data)
export const getGalleryArtwork = (id, signal) => api.get(`/gallery/${id}`, { signal }).then((r) => r.data.data)
