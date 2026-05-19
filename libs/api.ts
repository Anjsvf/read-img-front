import axios from 'axios'
import Cookies from 'js-cookie'

const TOKEN_KEY = 'meter_token'
const USER_KEY  = 'meter_user'


const COOKIE_OPTIONS: Cookies.CookieAttributes = {
  expires: 1, // 1 dia
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
}

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})


api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})


api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      clearSession()
      window.location.href = '/auth/login'
    }
    return Promise.reject(error)
  }
)

// ─── Sessão ───────────────────────────────────────────────────────────────────

export function setSession(token: string, user: object) {
  Cookies.set(TOKEN_KEY, token, COOKIE_OPTIONS)

  if (typeof window !== 'undefined') {
    sessionStorage.setItem(USER_KEY, JSON.stringify(user))
  }
}

export function getToken(): string | undefined {
  return Cookies.get(TOKEN_KEY)
}

export function getUser() {
  if (typeof window === 'undefined') return null
  try {
    const raw = sessionStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function clearSession() {
  Cookies.remove(TOKEN_KEY)
  if (typeof window !== 'undefined') sessionStorage.removeItem(USER_KEY)
}

export function isAuthenticated(): boolean {
  return !!getToken()
}
