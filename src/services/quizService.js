import { api } from './api'

export const listQuizzes = (params = {}, signal) =>
  api.get('/quizzes', { params, signal }).then((r) => r.data.data)

/** Detail quiz: soal dan pilihan TANPA kunci jawaban. */
export const getQuiz = (slug, signal) => api.get(`/quizzes/${slug}`, { signal }).then((r) => r.data.data)

/** Kirim jawaban. Penilaian dilakukan di server; respons berisi skor, pembahasan, dan materi yang disarankan. */
export const submitQuiz = (slug, answers) =>
  api.post(`/quizzes/${slug}/submit`, { answers }).then((r) => r.data.data)

export const getAttempt = (uuid, signal) => api.get(`/quiz-attempts/${uuid}`, { signal }).then((r) => r.data.data)

export const claimAttempt = (uuid) => api.post(`/quiz-attempts/${uuid}/claim`).then((r) => r.data.data)
