import axios from 'axios'

// We configure a singleton Axios instance.
// In dev, the Vite proxy directs these to localhost:8000
const api = axios.create({
  baseURL: '/',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Optional: Interceptors for global error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

export const fetchCollections = async () => {
  const { data } = await api.get('/collections')
  return data
}

export const getCollection = async (id) => {
  const { data } = await api.get(`/collections/${id}`)
  return data
}

export const getCollectionImages = async (id) => {
  const { data } = await api.get(`/collections/${id}/images`)
  return data
}

export const createCollection = async (name) => {
  const { data } = await api.post('/collections', { name })
  return data
}

export const deleteCollection = async (id) => {
  const { data } = await api.delete(`/collections/${id}`)
  return data
}

export const uploadToCollection = async (id, formData, onUploadProgress) => {
  // formData requires multipart/form-data, axial handles headers automatically
  // but it's good practice to specify it if avoiding defaults
  const { data } = await api.post(`/collections/${id}/upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress
  })
  return data
}

export const processCollection = async (id, force = false) => {
  const { data } = await api.post(`/collections/${id}/process?force=${force}`)
  return data
}

export const getCollectionStatus = async (id) => {
  const { data } = await api.get(`/collections/${id}/status`)
  return data
}

export const searchCollection = async (id, query, limit = 50, maxDistance = 1.95) => {
  const { data } = await api.get(`/collections/${id}/search`, {
    params: { q: query, limit, max_distance: maxDistance }
  })
  return data
}

export const setCollectionThumbnail = async (id, filename) => {
  const { data } = await api.patch(`/collections/${id}/thumbnail`, { filename })
  return data
}

export const getAnalytics = async () => {
  const { data } = await api.get('/analytics')
  return data
}

export const scanDuplicates = async (id) => {
  const { data } = await api.get(`/collections/${id}/duplicatesScan`)
  return data
}

export const resolveDuplicates = async (id, keep_id, delete_ids) => {
  const { data } = await api.post(`/collections/${id}/duplicatesResolve`, { keep_id, delete_ids })
  return data
}

export const scanDuplicatesFiles = async (id) => {
  const { data } = await api.get(`/collections/${id}/duplicatesScanFiles`)
  return data
}

export const resolveDuplicatesFiles = async (id, keep, deleteList) => {
  const { data } = await api.post(`/collections/${id}/duplicatesResolveFiles`, { keep, delete: deleteList })
  return data
}

export default api
