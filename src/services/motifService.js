import { api } from './api'

/** Daftar motif. Mengembalikan { data, meta, links } (paginasi Laravel). */
export const listMotifs = (params = {}, signal) =>
  api.get('/motifs', { params, signal }).then((r) => r.data)

export const getMotifFilters = (signal) =>
  api.get('/motifs/filters', { signal }).then((r) => r.data.data)

export const getMotif = (slug, signal) =>
  api.get(`/motifs/${slug}`, { signal }).then((r) => r.data.data)
