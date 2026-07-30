import axios from 'axios'

/**
 * Single place the backend URL is configured.
 *
 * Previously every component hardcoded `http://localhost:8000`, which meant the
 * frontend could only ever talk to a local backend. Set NEXT_PUBLIC_API_URL to
 * point a deployed frontend at a deployed backend.
 */
export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:8000'

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 30_000,
})

/** Pull a human-readable message out of an axios error. */
export function errorMessage(err: unknown, fallback = 'Something went wrong.'): string {
  if (axios.isAxiosError(err)) {
    const detail = err.response?.data?.detail
    if (typeof detail === 'string') return detail
    if (err.code === 'ECONNABORTED') return 'The request timed out.'
    if (!err.response) {
      return `Cannot reach the backend at ${API_BASE}. Is it running?`
    }
    return err.message
  }
  return err instanceof Error ? err.message : fallback
}
