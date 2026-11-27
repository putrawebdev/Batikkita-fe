import { api } from './api'

export const getSettings = () => api.get('/settings').then((r) => r.data.data)
