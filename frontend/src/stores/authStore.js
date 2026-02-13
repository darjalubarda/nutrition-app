import { create } from 'zustand'

const useAuthStore = create((set, get) => ({
  user: null,
  accessToken: localStorage.getItem('access_token') || null,
  refreshToken: localStorage.getItem('refresh_token') || null,

  setAuth: (user, accessToken, refreshToken) => {
    localStorage.setItem('access_token', accessToken)
    localStorage.setItem('refresh_token', refreshToken)
    set({ user, accessToken, refreshToken })
  },

  setUser: (user) => {
    set({ user })
  },

  clearAuth: () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    set({ user: null, accessToken: null, refreshToken: null })
  },

  isAuthenticated: () => {
    return !!get().accessToken
  },

  getAccessToken: () => {
    return get().accessToken || localStorage.getItem('access_token')
  },
}))

export default useAuthStore
