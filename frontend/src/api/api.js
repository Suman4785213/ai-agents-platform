import axios from 'axios'

const API = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
})

// Attach JWT token automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ── Auth ────────────────────────────────────────────────────────────────────
export const loginUser    = (data) => API.post('/login/', data)
export const registerUser = (data) => API.post('/register/', data)

// ── Agents ──────────────────────────────────────────────────────────────────
export const getAgents    = (params = {}) => API.get('/agents/', { params })
export const searchAgents = (q) =>
  API.get(`/agents/search/?q=${encodeURIComponent(q)}`)

export const getAgentDetail = (name) =>
  API.get(`/agents/${encodeURIComponent(name)}/`)

export const compareAgents = (names) =>
  API.get(`/agents/compare/?names=${names.map(encodeURIComponent).join(',')}`)

export const addAgent = (data) => API.post('/agents/add/', data)

export const updateAgent = (name, data) =>
  API.put(`/agents/${encodeURIComponent(name)}/update/`, data)

export const deleteAgent = (name) =>
  API.delete(`/agents/${encodeURIComponent(name)}/delete/`)

// ── Reviews ─────────────────────────────────────────────────────────────────
export const addReview = (agentName, data) =>
  API.post(`/agents/${encodeURIComponent(agentName)}/review/`, data)

export default API