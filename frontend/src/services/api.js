import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

// Flag to prevent multiple simultaneous refresh attempts
let isRefreshing = false
let refreshSubscribers = []

// Subscribe to token refresh
const subscribeTokenRefresh = (callback) => {
  refreshSubscribers.push(callback)
}

// Notify all subscribers when token is refreshed
const onTokenRefreshed = (newToken) => {
  refreshSubscribers.forEach((callback) => callback(newToken))
  refreshSubscribers = []
}

// Clear auth and redirect to login
export const forceLogout = () => {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
  // Only redirect if not already on login/register pages
  const currentPath = window.location.pathname
  if (!currentPath.includes('/login') && !currentPath.includes('/register')) {
    window.location.href = '/login?expired=true'
  }
}

// Try to refresh the access token
const refreshAccessToken = async () => {
  const refreshToken = localStorage.getItem('refresh_token')

  if (!refreshToken) {
    return null
  }

  try {
    const response = await axios.post(`${API_URL}/api/v1/auth/refresh`, {
      refresh_token: refreshToken,
    })

    const newAccessToken = response.data.access_token
    localStorage.setItem('access_token', newAccessToken)
    return newAccessToken
  } catch (error) {
    // Refresh token is also invalid/expired
    return null
  }
}

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling and token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // If error is 401 and we haven't already tried to refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Wait for the ongoing refresh to complete
        return new Promise((resolve) => {
          subscribeTokenRefresh((newToken) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`
            resolve(api(originalRequest))
          })
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const newToken = await refreshAccessToken()

        if (newToken) {
          isRefreshing = false
          onTokenRefreshed(newToken)
          originalRequest.headers.Authorization = `Bearer ${newToken}`
          return api(originalRequest)
        } else {
          // Refresh failed - force logout
          isRefreshing = false
          forceLogout()
          return Promise.reject(error)
        }
      } catch (refreshError) {
        isRefreshing = false
        forceLogout()
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

// ============================================
// Wrapper for fetch-based components
// ============================================

/**
 * Authenticated fetch wrapper that handles token expiry
 * Use this instead of raw fetch() for API calls
 */
export const authFetch = async (url, options = {}) => {
  const token = localStorage.getItem('access_token')

  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  }

  // Make the request
  let response = await fetch(url, config)

  // If 401, try to refresh token
  if (response.status === 401) {
    const newToken = await refreshAccessToken()

    if (newToken) {
      // Retry with new token
      config.headers.Authorization = `Bearer ${newToken}`
      response = await fetch(url, config)
    } else {
      // Refresh failed - force logout
      forceLogout()
      throw new Error('Session expired')
    }
  }

  return response
}

/**
 * Get the full API URL for a path
 */
export const getApiUrl = (path) => {
  return `${API_URL}${path}`
}

export { API_URL }
export default api
