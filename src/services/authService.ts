import { createId } from '@/lib/utils'
import type { AuthResponse } from '@/types'
import { api, mockDelay, USE_MOCK } from './api'

export const DEMO_CREDENTIALS = { email: 'demo@smartcart.com', password: 'smartcart123' }

const mockUsers = new Map<string, { id: string; name: string; email: string; password: string }>([
  [DEMO_CREDENTIALS.email, { id: 'usr_demo', name: 'Alex Morgan', email: DEMO_CREDENTIALS.email, password: DEMO_CREDENTIALS.password }],
])

export const authService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    if (!USE_MOCK) return (await api.post<AuthResponse>('/auth/login', { email, password })).data

    await mockDelay(600)
    const record = mockUsers.get(email.trim().toLowerCase())
    if (!record || record.password !== password) throw new Error('Invalid email or password')
    return { user: { id: record.id, name: record.name, email: record.email }, token: createId('mock_token') }
  },

  async register(name: string, email: string, password: string): Promise<AuthResponse> {
    if (!USE_MOCK) return (await api.post<AuthResponse>('/auth/register', { name, email, password })).data

    await mockDelay(700)
    const normalized = email.trim().toLowerCase()
    if (mockUsers.has(normalized)) throw new Error('An account with this email already exists')
    const record = { id: createId('usr'), name: name.trim(), email: normalized, password }
    mockUsers.set(normalized, record)
    return { user: { id: record.id, name: record.name, email: record.email }, token: createId('mock_token') }
  },
}
