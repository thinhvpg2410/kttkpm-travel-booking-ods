import axios from 'axios'

const BASE_URL = import.meta.env.VITE_ORCHESTRATOR_URL || 'http://localhost:8080'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
})

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers['Authorization'] = `Bearer ${token}`
  return config
})

// Unwrap response data
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const msg = err.response?.data?.message || err.message || 'Lỗi kết nối'
    return Promise.reject({ ...err.response?.data, message: msg, status: err.response?.status })
  }
)

export default api
