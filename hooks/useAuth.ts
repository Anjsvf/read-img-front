'use client'

import { useRouter } from 'next/navigation'
import { api, setSession, clearSession, getUser, isAuthenticated } from '@/libs/api'
import { AuthResponse } from '@/types'

export function useAuth() {
  const router = useRouter()

  async function register(name: string, email: string, password: string) {
    const { data } = await api.post<AuthResponse>('/auth/register', { name, email, password })
    setSession(data.token, { name: data.name, customer_code: data.customer_code })
    router.push('/dashboard')
    return data
  }

  async function login(email: string, password: string) {
    const { data } = await api.post<AuthResponse>('/auth/login', { email, password })
    setSession(data.token, { name: data.name, customer_code: data.customer_code })
    router.push('/dashboard')
    return data
  }

  function logout() {
    clearSession()
    router.push('/auth/login')
  }

  return { register, login, logout, getUser, isAuthenticated }
}
