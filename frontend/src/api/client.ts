import type { DecryptResponse, EncryptResponse, HistoryItem } from '../types'

// Vite exposes build-time env vars prefixed VITE_ via import.meta.env.
// Falls back to localhost:8000 (the backend's default `uvicorn` port) for
// local dev when no .env is present.
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000'

export class ApiRequestError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiRequestError'
    this.status = status
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...init,
    })
  } catch {
    throw new ApiRequestError(
      `Could not reach the API at ${API_BASE}. Is the backend running?`,
      0,
    )
  }

  if (!res.ok) {
    let detail = `Request failed with status ${res.status}`
    try {
      const body = (await res.json()) as { detail?: string }
      if (body.detail) detail = body.detail
    } catch {
      // response had no JSON body; keep the generic message
    }
    throw new ApiRequestError(detail, res.status)
  }

  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}

export const api = {
  encrypt: (plaintext: string) =>
    request<EncryptResponse>('/api/encrypt', {
      method: 'POST',
      body: JSON.stringify({ plaintext }),
    }),

  decrypt: (token: string, key_hex: string) =>
    request<DecryptResponse>('/api/decrypt', {
      method: 'POST',
      body: JSON.stringify({ token, key_hex }),
    }),

  history: (limit = 50) => request<HistoryItem[]>(`/api/history?limit=${limit}`),

  clearHistory: () => request<void>('/api/history', { method: 'DELETE' }),
}
