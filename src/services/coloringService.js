import { api } from './api'

export const listTemplates = (params = {}, signal) =>
  api.get('/coloring-templates', { params, signal }).then((r) => r.data)

/** Detail template. Respons memuat isi SVG di field `svg`. */
export const getTemplate = (id, signal) =>
  api.get(`/coloring-templates/${id}`, { signal }).then((r) => r.data.data)
