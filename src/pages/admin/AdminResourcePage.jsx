import { useEffect, useRef, useState } from 'react'
import EmptyState from '../../components/common/EmptyState'
import ImageWithFallback from '../../components/common/ImageWithFallback'
import Pagination from '../../components/common/Pagination'
import RichTextEditor from '../../components/common/RichTextEditor'
import { Skeleton } from '../../components/common/Skeleton'
import { useFetch } from '../../hooks/useFetch'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useSearchInput } from '../../hooks/useSearchInput'
import { useUrlFilters } from '../../hooks/useUrlFilters'
import {
  createAdminResource,
  deleteAdminResource,
  getAdminCategories,
  getAdminResource,
  listAdminResources,
  removeMotifImage,
  setAdminResourceStatus,
  setMotifPrimaryImage,
  updateAdminResource,
  uploadAdminFile,
  uploadInlineAdminImage,
  uploadMotifImage,
} from '../../services/adminService'
import { getErrorMessage, getFieldErrors } from '../../utils/errors'

const META = {
  motifs: { title: 'Motif Batik', endpoint: 'Motif Batik', icon: 'fa-shapes', primary: 'name', image: 'image' },
  materials: { title: 'Academy', endpoint: 'learning-materials', icon: 'fa-book-open', primary: 'title', image: 'cover_image' },
  tutorials: { title: 'Tutorial', endpoint: 'tutorials', icon: 'fa-list-check', primary: 'title', image: 'cover_image' },
  quizzes: { title: 'Quiz', endpoint: 'quizzes', icon: 'fa-circle-question', primary: 'title' },
  templates: { title: 'Coloring Templates', endpoint: 'coloring-templates', icon: 'fa-palette', primary: 'name', image: 'preview_image' },
}

const FIELD_LABELS = {
  title: 'Judul',
  category_id: 'Kategori Academy',
  reading_time: 'Waktu baca',
  summary: 'Ringkasan',
  content: 'Konten',
}

function freshForm(type) {
  const common = { slug: '', status: 'draft' }
  if (type === 'motifs') return { ...common, name: '', region: '', category: '', description: '', history: '', philosophy: '', characteristics: '', traditional_colors: [] }
  if (type === 'materials') return { ...common, category_id: '', title: '', summary: '', content: '', reading_time: '', is_featured: false, motif_ids: [] }
  if (type === 'tutorials') return { ...common, title: '', description: '', category: '', video_url: '', duration: 10, difficulty: 'pemula', toolsText: '', materialsText: '', steps: [] }
  if (type === 'quizzes') return { ...common, category_id: '', title: '', description: '', difficulty: 'mudah', questions: [{ question: '', explanation: '', options: [{ option_text: '', is_correct: true }, { option_text: '', is_correct: false }] }] }
  return { ...common, name: '', description: '', category: '', motif_id: '', svg: null }
}

function Field({ label, id, error, children, className = '' }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label">{label}</label>
      {children}
      {error && <p className="mt-1 text-sm text-[#B03A2E]">{error}</p>}
    </div>
  )
}

function TextInput({ id, value, onChange, type = 'text', placeholder, min, max }) {
  return <input id={id} type={type} value={value ?? ''} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} min={min} max={max} className="field" />
}

function TextArea({ id, value, onChange, rows = 4, placeholder }) {
  return <textarea id={id} value={value ?? ''} onChange={(event) => onChange(event.target.value)} rows={rows} placeholder={placeholder} className="field !h-auto py-3" />
}

function statusLabel(status) {
  return status === 'published' ? 'Dipublikasikan' : 'Draft'
}

export default function AdminResourcePage({ type }) {
  const meta = META[type]
  usePageTitle(`Admin · ${meta.title}`)
  const { params, update } = useUrlFilters()
  const q = params.get('q') || ''
  const status = params.get('status') || ''
  const region = params.get('region') || ''
  const category = params.get('category') || ''
  const categoryId = params.get('category_id') || ''
  const difficulty = params.get('difficulty') || ''
  const motifId = params.get('motif_id') || ''
  const page = Math.max(1, Number(params.get('page') || 1))
  const [search, setSearch] = useSearchInput(q, (value) => update({ q: value, page: 1 }))
  const list = useFetch(
    (signal) => listAdminResources(type, { q, status, region, category, category_id: categoryId, difficulty, motif_id: motifId, page, per_page: 15 }, signal),
    [type, q, status, region, category, categoryId, difficulty, motifId, page],
  )
  const categories = useFetch(
    (signal) => ['materials', 'quizzes'].includes(type) ? getAdminCategories(type, signal) : Promise.resolve([]),
    [type],
  )
  const motifs = useFetch(
    (signal) => ['materials', 'templates'].includes(type)
      ? listAdminResources('motifs', { per_page: 100 }, signal).then((response) => response.data ?? [])
      : Promise.resolve([]),
    [type],
  )
  const records = list.data?.data ?? []
  const pagination = list.data?.meta

  const [editing, setEditing] = useState(null)
  const [editorOpen, setEditorOpen] = useState(false)
  const [form, setForm] = useState(() => freshForm(type))
  const [files, setFiles] = useState({ primary: [], cover: null, svg: null, steps: [], questions: [] })
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [message, setMessage] = useState('')
  const [inlineImage, setInlineImage] = useState(null)
  const [uploadingInlineImage, setUploadingInlineImage] = useState(false)
  const contentEditorRef = useRef(null)

  useEffect(() => {
    setEditing(null)
    setEditorOpen(false)
    setForm(freshForm(type))
    setFiles({ primary: [], cover: null, svg: null, steps: [], questions: [] })
    setError('')
    setFieldErrors({})
    setMessage('')
  }, [type])

  const set = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
    setFieldErrors((current) => {
      const next = { ...current }
      delete next[key]
      return next
    })
    setError('')
  }

  function startCreate() {
    setEditing(null)
    setEditorOpen(true)
    setForm(freshForm(type))
    setFiles({ primary: [], cover: null, svg: null, steps: [], questions: [] })
    setInlineImage(null)
    setFieldErrors({})
    setError('')
    setMessage('')
  }

  async function startEdit(id) {
    setSaving(true)
    setError('')
    try {
      const record = await getAdminResource(type, id)
      const next = { ...freshForm(type), ...record }
      if (type === 'tutorials') {
        next.toolsText = (record.tools ?? []).join(', ')
        next.materialsText = (record.materials ?? []).join(', ')
      }
      setEditing(id)
      setEditorOpen(true)
      setForm(next)
      setFiles({ primary: [], cover: null, svg: null, steps: [], questions: [] })
      setInlineImage(null)
      setFieldErrors({})
      setMessage('')
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setSaving(false)
    }
  }

  function buildPayload() {
    const payload = { ...form }
    ;['id', 'created_at', 'updated_at', 'images', 'image', 'cover_image', 'preview_image', 'svg', 'svg_url', 'region_count', 'motif', 'motifs', 'steps_count', 'questions_count'].forEach((key) => delete payload[key])
    if (payload.category && typeof payload.category === 'object') delete payload.category
    if (type === 'materials') {
      payload.category_id = Number(form.category_id)
      payload.reading_time = form.reading_time ? Number(form.reading_time) : undefined
      payload.motif_ids = (form.motif_ids ?? []).map(Number)
    }
    if (type === 'tutorials') {
      payload.duration = Number(form.duration)
      payload.tools = form.toolsText.split(',').map((item) => item.trim()).filter(Boolean)
      payload.materials = form.materialsText.split(',').map((item) => item.trim()).filter(Boolean)
      payload.steps = form.steps.map(({ id, title, description }) => ({ ...(id ? { id } : {}), title, description }))
      delete payload.toolsText
      delete payload.materialsText
    }
    if (type === 'quizzes') {
      payload.category_id = Number(form.category_id)
      payload.questions = form.questions.map(({ id, question, explanation, options }) => ({
        ...(id ? { id } : {}),
        question,
        explanation,
        options: options.map(({ id: optionId, option_text, is_correct }) => ({ ...(optionId ? { id: optionId } : {}), option_text, is_correct })),
      }))
    }
    if (type === 'templates') payload.motif_id = form.motif_id ? Number(form.motif_id) : null
    if (type === 'motifs') {
      payload.traditional_colors = form.traditional_colors
    }
    Object.keys(payload).forEach((key) => payload[key] === undefined && delete payload[key])
    return payload
  }

  async function save(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setFieldErrors({})
    setMessage('')
    try {
      let saved
      const payload = buildPayload()
      if (type === 'templates' && !editing) {
        if (!files.svg) throw new Error('Pilih file SVG untuk template baru.')
        const multipart = new FormData()
        Object.entries(payload).forEach(([key, value]) => {
          if (value !== null && value !== undefined) multipart.append(key, value)
        })
        multipart.append('svg', files.svg)
        saved = await createAdminResource(type, multipart)
      } else {
        saved = editing
          ? await updateAdminResource(type, editing, payload)
          : await createAdminResource(type, payload)
      }
      setEditing(saved.id)
      setForm((current) => ({ ...current, ...saved }))

      if (type === 'motifs' && files.primary.length) {
        for (let index = 0; index < files.primary.length; index += 1) {
          saved = await uploadMotifImage(saved.id, files.primary[index], index === 0 && !(form.images?.length))
        }
      }
      if (type === 'materials' && files.cover) {
        saved = await uploadAdminFile(`/admin/learning-materials/${saved.id}/cover`, 'image', files.cover)
      }
      if (type === 'tutorials') {
        if (files.cover) saved = await uploadAdminFile(`/admin/tutorials/${saved.id}/cover`, 'image', files.cover)
        for (let index = 0; index < files.steps.length; index += 1) {
          const file = files.steps[index]
          const step = saved.steps?.[index]
          if (file && step?.id) saved = await uploadAdminFile(`/admin/tutorials/${saved.id}/steps/${step.id}/image`, 'image', file)
        }
      }
      if (type === 'quizzes') {
        for (let index = 0; index < files.questions.length; index += 1) {
          const file = files.questions[index]
          const question = saved.questions?.[index]
          if (file && question?.id) saved = await uploadAdminFile(`/admin/quizzes/${saved.id}/questions/${question.id}/image`, 'image', file)
        }
      }
      if (type === 'templates' && editing && files.svg) {
        saved = await uploadAdminFile(`/admin/coloring-templates/${saved.id}/svg`, 'svg', files.svg)
      }
      setEditing(null)
      setEditorOpen(false)
      setMessage(`${meta.title} berhasil disimpan.`)
      list.reload()
    } catch (requestError) {
      setFieldErrors(getFieldErrors(requestError))
      setError(requestError.message && !requestError.response ? requestError.message : getErrorMessage(requestError, 'Data tidak dapat disimpan.'))
    } finally {
      setSaving(false)
    }
  }

  async function toggleStatus(record) {
    setBusyId(record.id)
    setError('')
    try {
      await setAdminResourceStatus(type, record.id, record.status === 'published' ? 'draft' : 'published')
      list.reload()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setBusyId(null)
    }
  }

  async function remove(record) {
    if (!window.confirm(`Hapus "${record[meta.primary]}"? Tindakan ini tidak dapat dibatalkan.`)) return
    setBusyId(record.id)
    setError('')
    try {
      await deleteAdminResource(type, record.id)
      list.reload()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setBusyId(null)
    }
  }

  function setStep(index, key, value) {
    const steps = [...form.steps]
    steps[index] = { ...steps[index], [key]: value }
    set('steps', steps)
  }

  function setQuestion(index, key, value) {
    const questions = [...form.questions]
    questions[index] = { ...questions[index], [key]: value }
    set('questions', questions)
  }

  function setOption(questionIndex, optionIndex, key, value) {
    const questions = [...form.questions]
    const options = [...questions[questionIndex].options]
    options[optionIndex] = { ...options[optionIndex], [key]: value }
    questions[questionIndex] = { ...questions[questionIndex], options }
    set('questions', questions)
  }

  function setCorrectOption(questionIndex, optionIndex) {
    const questions = [...form.questions]
    questions[questionIndex] = {
      ...questions[questionIndex],
      options: questions[questionIndex].options.map((option, index) => ({ ...option, is_correct: index === optionIndex })),
    }
    set('questions', questions)
  }

  function moveStep(index, offset) {
    const target = index + offset
    const steps = [...form.steps]
    ;[steps[index], steps[target]] = [steps[target], steps[index]]
    const stepFiles = [...files.steps]
    ;[stepFiles[index], stepFiles[target]] = [stepFiles[target], stepFiles[index]]
    set('steps', steps)
    setFiles((current) => ({ ...current, steps: stepFiles }))
  }

  function moveQuestion(index, offset) {
    const target = index + offset
    const questions = [...form.questions]
    ;[questions[index], questions[target]] = [questions[target], questions[index]]
    const questionFiles = [...files.questions]
    ;[questionFiles[index], questionFiles[target]] = [questionFiles[target], questionFiles[index]]
    set('questions', questions)
    setFiles((current) => ({ ...current, questions: questionFiles }))
  }

  async function removeImage(imageId) {
    try {
      await removeMotifImage(editing, imageId)
      const record = await getAdminResource(type, editing)
      setForm((current) => ({ ...current, ...record }))
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    }
  }

  async function makePrimaryImage(imageId) {
    try {
      const record = await setMotifPrimaryImage(editing, imageId)
      setForm((current) => ({ ...current, ...record }))
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    }
  }

  async function insertInlineImage() {
    if (!inlineImage) return
    setUploadingInlineImage(true)
    setError('')
    try {
      const url = await uploadInlineAdminImage(inlineImage)
      contentEditorRef.current?.insertImage(url)
      setInlineImage(null)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setUploadingInlineImage(false)
    }
  }

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Admin · Konten</p>
          <h1 className="mt-2 text-3xl font-bold">{meta.title}</h1>
          <p className="mt-2 text-sm text-muted">Cari, kelola, dan atur status konten.</p>
        </div>
        <button type="button" onClick={startCreate} className="btn-primary"><i className="fa-solid fa-plus" aria-hidden="true" /> Tambah {meta.title}</button>
      </header>

      {error && <p role="alert" className="mb-5 border border-[#B03A2E]/40 bg-[#B03A2E]/10 px-4 py-3 text-sm text-[#7A2219]">{error}</p>}
      {message && <p role="status" className="mb-5 border border-java/30 bg-java/5 px-4 py-3 text-sm text-java">{message}</p>}

      {editorOpen && ResourceEditor()}

      <section className="border border-line bg-warm">
        <div className={`grid gap-3 border-b border-line p-4 ${type === 'motifs' ? 'sm:grid-cols-2 xl:grid-cols-4' : ['materials', 'quizzes'].includes(type) ? 'sm:grid-cols-3' : type === 'templates' ? 'sm:grid-cols-2 xl:grid-cols-4' : type === 'tutorials' ? 'sm:grid-cols-2 xl:grid-cols-4' : 'sm:grid-cols-[1fr_200px]'}`}>
          <div className="relative">
            <label htmlFor="admin-search" className="sr-only">Cari konten</label>
            <i className="fa-solid fa-magnifying-glass pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input id="admin-search" value={search} onChange={(event) => setSearch(event.target.value)} className="field pl-11" placeholder={`Cari ${meta.title.toLowerCase()}...`} />
          </div>
          <select aria-label="Filter status" value={status} onChange={(event) => update({ status: event.target.value, page: 1 })} className="field">
            <option value="">Semua status</option><option value="published">Dipublikasikan</option><option value="draft">Draft</option>
          </select>
          {type === 'motifs' && <>
            <input aria-label="Filter daerah" value={region} onChange={(event) => update({ region: event.target.value, page: 1 })} className="field" placeholder="Filter daerah" />
            <input aria-label="Filter kategori motif" value={category} onChange={(event) => update({ category: event.target.value, page: 1 })} className="field" placeholder="Filter kategori" />
          </>}
          {['materials', 'quizzes'].includes(type) && <select aria-label="Filter kategori" value={categoryId} onChange={(event) => update({ category_id: event.target.value, page: 1 })} className="field">
            <option value="">Semua kategori</option>{(categories.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>}
          {type === 'quizzes' && <select aria-label="Filter kesulitan" value={difficulty} onChange={(event) => update({ difficulty: event.target.value, page: 1 })} className="field"><option value="">Semua tingkat</option><option value="mudah">Mudah</option><option value="sedang">Sedang</option><option value="sulit">Sulit</option></select>}
          {type === 'tutorials' && <>
            <input aria-label="Filter kategori tutorial" value={category} onChange={(event) => update({ category: event.target.value, page: 1 })} className="field" placeholder="Filter kategori" />
            <select aria-label="Filter kesulitan" value={difficulty} onChange={(event) => update({ difficulty: event.target.value, page: 1 })} className="field"><option value="">Semua tingkat</option><option value="pemula">Pemula</option><option value="menengah">Menengah</option><option value="mahir">Mahir</option></select>
          </>}
          {type === 'templates' && <>
            <input aria-label="Filter kategori template" value={category} onChange={(event) => update({ category: event.target.value, page: 1 })} className="field" placeholder="Filter kategori" />
            <select aria-label="Filter motif template" value={motifId} onChange={(event) => update({ motif_id: event.target.value, page: 1 })} className="field"><option value="">Semua motif</option>{(motifs.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
          </>}
        </div>
        <div aria-live="polite">
          {list.loading && <div className="space-y-3 p-4" role="status" aria-label="Memuat konten">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div>}
          {list.error && <EmptyState title="Konten belum dapat dimuat" text="Periksa koneksi atau hak akses akun admin." action={<button onClick={list.reload} className="btn-primary">Coba lagi</button>} />}
          {!list.loading && !list.error && records.length === 0 && <EmptyState title="Konten tidak ditemukan" text={q ? 'Coba kata kunci lain.' : 'Tambahkan konten baru untuk mulai mengelola.'} />}
          {records.length > 0 && (
            <div className="divide-y divide-line">
              {records.map((record) => (
                <article key={record.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                  {meta.image && <ImageWithFallback src={record[meta.image]} alt="" label={record[meta.primary]} className="h-16 w-20 shrink-0 object-cover" />}
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-medium text-sogan">{record[meta.primary]}</h2>
                    <p className="mt-1 truncate text-xs text-muted">
                      {record.slug || record.category?.name || record.category || `ID ${record.id}`}
                      {record.steps_count != null && ` · ${record.steps_count} langkah`}
                      {record.questions_count != null && ` · ${record.questions_count} soal`}
                    </p>
                  </div>
                  <span className={`w-fit border px-2.5 py-1 text-xs font-medium ${record.status === 'published' ? 'border-[#6B7A4B]/30 bg-[#6B7A4B]/5 text-[#3F5A3A]' : 'border-line bg-cream text-muted'}`}>
                    {statusLabel(record.status)}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => startEdit(record.id)} disabled={saving || busyId === record.id} className="btn-outline !min-h-[40px] !px-3 !py-2 !text-sm">Ubah</button>
                    <button type="button" onClick={() => toggleStatus(record)} disabled={busyId === record.id} className="btn !min-h-[40px] !px-3 !py-2 !text-sm text-java hover:bg-cream">
                      {busyId === record.id ? '...' : record.status === 'published' ? 'Jadikan draft' : 'Terbitkan'}
                    </button>
                    <button type="button" onClick={() => remove(record)} disabled={busyId === record.id} className="btn !min-h-[40px] !px-3 !py-2 !text-sm text-[#B03A2E] hover:bg-[#B03A2E]/5">Hapus</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
        <Pagination page={pagination?.current_page ?? 1} lastPage={pagination?.last_page ?? 1} onChange={(nextPage) => update({ page: nextPage })} />
      </section>

    </div>
  )

  function ResourceEditor() {
    return (
      <form onSubmit={save} className="mb-6 border border-line bg-warm p-5 sm:p-7">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div><p className="eyebrow !text-xs">{editing ? 'Edit konten' : 'Konten baru'}</p><h2 className="mt-1 text-2xl font-semibold">{editing ? `Ubah ${meta.title}` : `Tambah ${meta.title}`}</h2></div>
          <button type="button" onClick={() => setEditorOpen(false)} className="h-10 w-10 text-muted hover:bg-cream" aria-label="Tutup form"><i className="fa-solid fa-xmark" aria-hidden="true" /></button>
        </div>
        {Object.values(fieldErrors).some(Boolean) && <div role="alert" className="mb-5 border border-[#B03A2E]/40 bg-[#B03A2E]/10 px-4 py-3 text-sm text-[#7A2219]">
          <p className="font-semibold">Periksa isian berikut:</p>
          <ul className="mt-1 list-disc pl-5">{Object.entries(fieldErrors).filter(([, text]) => text).map(([field, text]) => <li key={field}>{FIELD_LABELS[field] || field}: {text}</li>)}</ul>
        </div>}
        <div className="grid gap-4 md:grid-cols-2">
          {(type === 'motifs' || type === 'templates') && (
            <Field label="Nama" id="name" error={fieldErrors.name}><TextInput id="name" value={form.name} onChange={(value) => set('name', value)} /></Field>
          )}
          {['materials', 'tutorials', 'quizzes'].includes(type) && (
            <Field label="Judul" id="title" error={fieldErrors.title}><TextInput id="title" value={form.title} onChange={(value) => set('title', value)} /></Field>
          )}
          {!['templates'].includes(type) && (
            <Field label="Slug (opsional, dibuat otomatis jika kosong)" id="slug" error={fieldErrors.slug}><TextInput id="slug" value={form.slug} onChange={(value) => set('slug', value)} /></Field>
          )}
          {type === 'motifs' && <>
            <Field label="Daerah" id="region" error={fieldErrors.region}><TextInput id="region" value={form.region} onChange={(value) => set('region', value)} /></Field>
            <Field label="Kategori" id="category" error={fieldErrors.category}><TextInput id="category" value={form.category} onChange={(value) => set('category', value)} /></Field>
            <Field label="Deskripsi" id="description" className="md:col-span-2"><TextArea id="description" value={form.description} onChange={(value) => set('description', value)} rows={3} /></Field>
            <Field label="Sejarah" id="history" className="md:col-span-2"><TextArea id="history" value={form.history} onChange={(value) => set('history', value)} /></Field>
            <Field label="Filosofi" id="philosophy"><TextArea id="philosophy" value={form.philosophy} onChange={(value) => set('philosophy', value)} /></Field>
            <Field label="Karakteristik" id="characteristics"><TextArea id="characteristics" value={form.characteristics} onChange={(value) => set('characteristics', value)} /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!form.is_featured} onChange={(event) => set('is_featured', event.target.checked)} className="h-4 w-4 accent-java" /> Motif unggulan</label>
          </>}
          {type === 'materials' && <>
            <Field label="Kategori Academy" id="category_id" error={fieldErrors.category_id}>
              <select id="category_id" value={form.category_id} onChange={(event) => set('category_id', event.target.value)} className="field"><option value="">Pilih kategori</option>{(categories.data ?? []).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>
            </Field>
            <Field label="Waktu baca (menit)" id="reading_time" error={fieldErrors.reading_time}><TextInput id="reading_time" type="number" min="1" value={form.reading_time} onChange={(value) => set('reading_time', value)} /></Field>
            <Field label="Ringkasan" id="summary" error={fieldErrors.summary} className="md:col-span-2"><TextArea id="summary" value={form.summary} onChange={(value) => set('summary', value)} rows={2} /></Field>
            <Field label="Konten materi" id="content" error={fieldErrors.content} className="md:col-span-2">
              <RichTextEditor ref={contentEditorRef} id="content" value={form.content} onChange={(value) => set('content', value)} />
              <p className="mt-1 text-xs text-muted">Tulis seperti biasa, lalu gunakan tombol format. Tidak perlu mengetik kode HTML.</p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => setInlineImage(event.target.files?.[0] || null)} className="field !min-h-10 max-w-sm !py-2" aria-label="Pilih gambar untuk isi materi" />
                <button type="button" disabled={!inlineImage || uploadingInlineImage} onClick={insertInlineImage} className="btn-outline !min-h-10 !px-3 !py-2 !text-sm">{uploadingInlineImage ? 'Mengunggah...' : 'Unggah & sisipkan gambar'}</button>
              </div>
            </Field>
            <Field label="Motif terkait" id="motif_ids" className="md:col-span-2">
              <select id="motif_ids" multiple value={(form.motif_ids ?? []).map(String)} onChange={(event) => set('motif_ids', Array.from(event.target.selectedOptions, (option) => Number(option.value)))} className="field min-h-32">
                {(motifs.data ?? []).map((motif) => <option key={motif.id} value={motif.id}>{motif.name}</option>)}
              </select>
              <p className="mt-1 text-xs text-muted">Gunakan Ctrl/Cmd untuk memilih beberapa motif.</p>
            </Field>
            <Field label="Sampul" id="cover"><input id="cover" type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => setFiles((current) => ({ ...current, cover: event.target.files?.[0] || null }))} className="field !py-2.5" /></Field>
            <label className="flex items-center gap-2 self-end pb-3 text-sm"><input type="checkbox" checked={!!form.is_featured} onChange={(event) => set('is_featured', event.target.checked)} className="h-4 w-4 accent-java" /> Materi unggulan</label>
          </>}
          {type === 'tutorials' && <>
            <Field label="Kategori" id="category" error={fieldErrors.category}><TextInput id="category" value={form.category} onChange={(value) => set('category', value)} /></Field>
            <Field label="Durasi (menit)" id="duration"><TextInput id="duration" type="number" min="1" value={form.duration} onChange={(value) => set('duration', value)} /></Field>
            <Field label="Tingkat kesulitan" id="difficulty"><select id="difficulty" value={form.difficulty} onChange={(event) => set('difficulty', event.target.value)} className="field"><option value="pemula">Pemula</option><option value="menengah">Menengah</option><option value="mahir">Mahir</option></select></Field>
            <Field label="Video URL (opsional)" id="video_url"><TextInput id="video_url" value={form.video_url} onChange={(value) => set('video_url', value)} /></Field>
            <Field label="Deskripsi" id="description" className="md:col-span-2"><TextArea id="description" value={form.description} onChange={(value) => set('description', value)} rows={3} /></Field>
            <Field label="Alat (pisahkan dengan koma)" id="toolsText"><TextInput id="toolsText" value={form.toolsText} onChange={(value) => set('toolsText', value)} /></Field>
            <Field label="Bahan (pisahkan dengan koma)" id="materialsText"><TextInput id="materialsText" value={form.materialsText} onChange={(value) => set('materialsText', value)} /></Field>
            <Field label="Sampul" id="tutorial-cover"><input id="tutorial-cover" type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => setFiles((current) => ({ ...current, cover: event.target.files?.[0] || null }))} className="field !py-2.5" /></Field>
            <div className="md:col-span-2">
              <div className="flex items-center justify-between"><h3 className="font-semibold">Langkah tutorial</h3><button type="button" onClick={() => set('steps', [...form.steps, { title: '', description: '' }])} className="text-sm font-medium text-terracotta">+ Tambah langkah</button></div>
              <div className="mt-3 space-y-3">
                {form.steps.map((step, index) => <div key={step.id ?? index} className="border border-line bg-cream p-4">
                  <div className="mb-3 flex items-center justify-between"><p className="text-sm font-semibold">Langkah {index + 1}</p><div className="flex gap-2">
                    <button type="button" disabled={index === 0} onClick={() => moveStep(index, -1)} className="px-2 text-muted disabled:opacity-30" aria-label="Pindah ke atas"><i className="fa-solid fa-arrow-up" /></button>
                    <button type="button" disabled={index === form.steps.length - 1} onClick={() => moveStep(index, 1)} className="px-2 text-muted disabled:opacity-30" aria-label="Pindah ke bawah"><i className="fa-solid fa-arrow-down" /></button>
                    <button type="button" onClick={() => { set('steps', form.steps.filter((_, i) => i !== index)); setFiles((current) => ({ ...current, steps: current.steps.filter((_, i) => i !== index) })) }} className="px-2 text-[#B03A2E]" aria-label="Hapus langkah"><i className="fa-solid fa-trash" /></button>
                  </div></div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <TextInput id={`step-title-${index}`} value={step.title} onChange={(value) => setStep(index, 'title', value)} placeholder="Judul langkah" />
                    <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => { const next = [...files.steps]; next[index] = event.target.files?.[0] || null; setFiles((current) => ({ ...current, steps: next })) }} className="field !py-2.5" aria-label={`Gambar langkah ${index + 1}`} />
                    <div className="md:col-span-2"><TextArea id={`step-description-${index}`} value={step.description} onChange={(value) => setStep(index, 'description', value)} rows={3} placeholder="Deskripsi langkah" /></div>
                  </div>
                  {step.image && <img src={step.image} alt="" className="mt-3 h-20 w-28 object-cover" />}
                </div>)}
              </div>
            </div>
          </>}
          {type === 'quizzes' && <>
            <Field label="Kategori quiz" id="category_id" error={fieldErrors.category_id}>
              <select id="category_id" value={form.category_id} onChange={(event) => set('category_id', event.target.value)} className="field"><option value="">Pilih kategori</option>{(categories.data ?? []).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>
            </Field>
            <Field label="Tingkat kesulitan" id="difficulty"><select id="difficulty" value={form.difficulty} onChange={(event) => set('difficulty', event.target.value)} className="field"><option value="mudah">Mudah</option><option value="sedang">Sedang</option><option value="sulit">Sulit</option></select></Field>
            <Field label="Deskripsi" id="description" className="md:col-span-2"><TextArea id="description" value={form.description} onChange={(value) => set('description', value)} rows={3} /></Field>
            <div className="md:col-span-2">
              <div className="flex items-center justify-between"><h3 className="font-semibold">Pertanyaan</h3><button type="button" onClick={() => set('questions', [...form.questions, { question: '', explanation: '', options: [{ option_text: '', is_correct: true }, { option_text: '', is_correct: false }] }])} className="text-sm font-medium text-terracotta">+ Tambah pertanyaan</button></div>
              <div className="mt-3 space-y-4">
                {form.questions.map((question, qi) => <div key={question.id ?? qi} className="border border-line bg-cream p-4">
                  <div className="mb-3 flex items-center justify-between"><h4 className="font-semibold">Pertanyaan {qi + 1}</h4><div className="flex items-center gap-2">
                    <button type="button" disabled={qi === 0} onClick={() => moveQuestion(qi, -1)} className="px-2 text-muted disabled:opacity-30" aria-label="Pindah pertanyaan ke atas"><i className="fa-solid fa-arrow-up" /></button>
                    <button type="button" disabled={qi === form.questions.length - 1} onClick={() => moveQuestion(qi, 1)} className="px-2 text-muted disabled:opacity-30" aria-label="Pindah pertanyaan ke bawah"><i className="fa-solid fa-arrow-down" /></button>
                    <button type="button" onClick={() => { set('questions', form.questions.filter((_, i) => i !== qi)); setFiles((current) => ({ ...current, questions: current.questions.filter((_, i) => i !== qi) })) }} className="text-sm text-[#B03A2E]"><i className="fa-solid fa-trash mr-1" aria-hidden="true" /> Hapus</button>
                  </div></div>
                  <TextArea id={`question-${qi}`} value={question.question} onChange={(value) => setQuestion(qi, 'question', value)} rows={2} placeholder="Tulis pertanyaan..." />
                  <TextArea id={`explanation-${qi}`} value={question.explanation} onChange={(value) => setQuestion(qi, 'explanation', value)} rows={2} placeholder="Penjelasan jawaban (opsional)" />
                  <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => { const next = [...files.questions]; next[qi] = event.target.files?.[0] || null; setFiles((current) => ({ ...current, questions: next })) }} className="field mt-3 !py-2.5" aria-label={`Gambar pertanyaan ${qi + 1}`} />
                  {question.image && <img src={question.image} alt="" className="mt-3 h-20 w-28 object-cover" />}
                  <div className="mt-3 space-y-2">
                    {question.options.map((option, oi) => <div key={option.id ?? oi} className="flex items-center gap-2">
                      <input type="radio" name={`correct-${qi}`} checked={!!option.is_correct} onChange={() => setCorrectOption(qi, oi)} aria-label={`Jadikan opsi ${oi + 1} jawaban benar`} className="h-4 w-4 accent-java" />
                      <input value={option.option_text} onChange={(event) => setOption(qi, oi, 'option_text', event.target.value)} className="field !min-h-10" placeholder={`Opsi ${oi + 1}`} />
                      <button type="button" disabled={question.options.length <= 2} onClick={() => setQuestion(qi, 'options', question.options.filter((_, index) => index !== oi))} className="px-2 text-[#B03A2E] disabled:opacity-30" aria-label="Hapus opsi"><i className="fa-solid fa-xmark" /></button>
                    </div>)}
                    <button type="button" disabled={question.options.length >= 6} onClick={() => setQuestion(qi, 'options', [...question.options, { option_text: '', is_correct: false }])} className="text-sm font-medium text-terracotta">+ Tambah opsi</button>
                    {fieldErrors[`questions.${qi}.options`] && <p className="text-sm text-[#B03A2E]">{fieldErrors[`questions.${qi}.options`]}</p>}
                  </div>
                </div>)}
              </div>
            </div>
          </>}
          {type === 'templates' && <>
            <Field label="Kategori" id="category"><TextInput id="category" value={form.category} onChange={(value) => set('category', value)} /></Field>
            <Field label="Motif terkait" id="motif_id">
              <select id="motif_id" value={form.motif_id ?? ''} onChange={(event) => set('motif_id', event.target.value)} className="field"><option value="">Tidak ada</option>{(motifs.data ?? []).map((motif) => <option key={motif.id} value={motif.id}>{motif.name}</option>)}</select>
            </Field>
            <Field label="Deskripsi" id="description" className="md:col-span-2"><TextArea id="description" value={form.description} onChange={(value) => set('description', value)} rows={3} /></Field>
            <Field label={editing ? 'Ganti file SVG (opsional)' : 'File SVG'} id="svg" error={fieldErrors.svg} className="md:col-span-2">
              <input id="svg" type="file" accept=".svg,image/svg+xml" onChange={(event) => setFiles((current) => ({ ...current, svg: event.target.files?.[0] || null }))} className="field !py-2.5" />
              <p className="mt-1 text-xs text-muted">SVG divalidasi server dan harus memiliki ID unik pada area interaktif.</p>
            </Field>
            {form.svg && <div className="md:col-span-2"><p className="mb-2 text-sm text-muted">Pratinjau SVG</p><iframe title="Pratinjau SVG template" sandbox="" srcDoc={`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;display:grid;place-items:center;min-height:100vh">${form.svg}</body>`} className="h-64 w-full border border-line bg-white" />{form.region_count != null && <p className="mt-1 text-xs text-muted">{form.region_count} area pewarnaan</p>}</div>}
          </>}
          {type === 'motifs' && <>
            <Field label="Warna tradisional" id="colors" className="md:col-span-2">
              <div className="space-y-3">
                {form.traditional_colors.map((color, index) => <div key={index} className="grid gap-2 sm:grid-cols-[1fr_100px_1fr_auto]">
                  <TextInput id={`color-name-${index}`} value={color.name} onChange={(value) => { const next = [...form.traditional_colors]; next[index] = { ...color, name: value }; set('traditional_colors', next) }} placeholder="Nama warna" />
                  <input type="color" value={color.hex || '#000000'} onChange={(event) => { const next = [...form.traditional_colors]; next[index] = { ...color, hex: event.target.value }; set('traditional_colors', next) }} className="field !p-1" aria-label="Pilih warna" />
                  <TextInput id={`color-meaning-${index}`} value={color.meaning} onChange={(value) => { const next = [...form.traditional_colors]; next[index] = { ...color, meaning: value }; set('traditional_colors', next) }} placeholder="Makna warna" />
                  <button type="button" onClick={() => set('traditional_colors', form.traditional_colors.filter((_, i) => i !== index))} className="px-3 text-[#B03A2E]" aria-label="Hapus warna"><i className="fa-solid fa-trash" /></button>
                </div>)}
                <button type="button" onClick={() => set('traditional_colors', [...form.traditional_colors, { name: '', hex: '#A66A3F', meaning: '' }])} className="text-sm font-medium text-terracotta">+ Tambah warna</button>
              </div>
            </Field>
            <Field label="Foto motif (JPG, PNG, WebP)" id="motif-images" className="md:col-span-2">
              <input id="motif-images" type="file" multiple accept="image/png,image/jpeg,image/webp" onChange={(event) => setFiles((current) => ({ ...current, primary: Array.from(event.target.files ?? []) }))} className="field !py-2.5" />
              {form.images?.length > 0 && <div className="mt-3 flex flex-wrap gap-3">{form.images.map((image) => <div key={image.id} className="relative">
                <img src={image.url} alt="" className={`h-20 w-24 object-cover ${image.is_primary ? 'ring-2 ring-java' : ''}`} />
                <div className="mt-1 flex gap-2 text-xs"><button type="button" onClick={() => makePrimaryImage(image.id)} className="text-java">Jadikan utama</button><button type="button" onClick={() => removeImage(image.id)} className="text-[#B03A2E]">Hapus</button></div>
              </div>)}</div>}
            </Field>
          </>}
          <Field label="Status" id="status">
            <select id="status" value={form.status} onChange={(event) => set('status', event.target.value)} className="field"><option value="draft">Draft</option><option value="published">Dipublikasikan</option></select>
          </Field>
        </div>
        {categories.error && <p className="mt-3 text-sm text-[#B03A2E]">Kategori tidak dapat dimuat. Muat ulang halaman.</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="submit" disabled={saving} className="btn-primary">{saving ? <><i className="fa-solid fa-circle-notch fa-spin" aria-hidden="true" /> Menyimpan...</> : 'Simpan'}</button>
          <button type="button" onClick={() => setEditorOpen(false)} className="btn-outline">Batal</button>
        </div>
      </form>
    )
  }
}

