import { api } from './api'

export const listMyArtworks = (params = {}, signal) =>
  api.get('/my-artworks', { params, signal }).then((response) => response.data)

export const listQuizHistory = (params = {}, signal) =>
  api.get('/my-quiz-history', { params, signal }).then((response) => response.data)

export const getLearningProgress = (signal) =>
  api.get('/my-learning-progress', { signal }).then((response) => response.data.data)
