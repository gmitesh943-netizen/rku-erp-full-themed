import { create } from 'zustand'

const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem('rku_token'),
  isAuthenticated: !!localStorage.getItem('rku_token'),

  login: (user, token) => {
    localStorage.setItem('rku_token', token)
    localStorage.setItem('rku_user', JSON.stringify(user))
    set({ user, token, isAuthenticated: true })
  },

  logout: () => {
    localStorage.removeItem('rku_token')
    localStorage.removeItem('rku_user')
    set({ user: null, token: null, isAuthenticated: false })
  },

  initUser: () => {
    const saved = localStorage.getItem('rku_user')
    if (saved) set({ user: JSON.parse(saved) })
  }
}))

export default useAuthStore
