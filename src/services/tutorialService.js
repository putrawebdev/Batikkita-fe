import { api } from './api'

export const listTutorials = (params = {}, signal) => api.get('/tutorials', { params, signal }).then((r) => r.data)
export const getTutorialFilters = (signal) => api.get('/tutorials/filters', { signal }).then((r) => r.data.data)
export const getTutorial = (slug, signal) => api.get(`/tutorials/${slug}`, { signal }).then((r) => r.data.data)
