import axios from 'axios'
import { loadSession, clearSession } from './session'

// Read the API base URL from the frontend .env file (VITE_API_URL).
// Fallback to http://localhost:8000 when not defined.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://sjbfwa-backend.onrender.com',
  headers: {
    'Content-type': 'application/json',
  },
})

// Attach the JWT access token (from the validated session) to every request.
api.interceptors.request.use(
  (config) => {
    const session = loadSession()
    if (session && session.access_token) {
      config.headers.Authorization = `Bearer ${session.access_token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// Clear expired/invalid sessions and send the user back to the correct login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      const wasAdmin = loadSession()?.role === 'admin'
      clearSession()

      const onLoginScreen =
        window.location.pathname === '/' || window.location.pathname === '/admin/login'

      if (!onLoginScreen) {
        window.location.assign(wasAdmin ? '/admin/login' : '/')
      }
    }

    return Promise.reject(error)
  },
)

export default api
