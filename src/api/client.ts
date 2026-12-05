import { getStoredToken } from '../auth/tokenStorage'
import { ApiError, type FieldError } from './ApiError'

interface RequestOptions {
  method?: string
  body?: unknown
  headers?: Record<string, string>
  signal?: AbortSignal
}

const GATEWAY_STATUSES = [502, 503, 504]

type UnauthorizedHandler = () => void

let onUnauthorized: UnauthorizedHandler | null = null

/**
 * Registers what happens when a call (other than login or register) is rejected with 401.
 * AuthProvider uses it to clear the token; the route guard then sends the user to /login.
 */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  onUnauthorized = handler
}

/**
 * Calls the backend with JSON in and out. Adds the bearer token when one is stored and throws
 * an ApiError for every non-2xx response and for network failures (status 0).
 */
export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json', ...options.headers }
  const token = getStoredToken()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }
  let body: string | undefined
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(options.body)
  }

  let response: Response
  try {
    response = await fetch(path, { method: options.method ?? 'GET', headers, body, signal: options.signal })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error
    }
    throw new ApiError(0, 'Network error', 'Could not reach the server')
  }

  if (response.status === 401 && !path.startsWith('/v1/auth/')) {
    onUnauthorized?.()
  }
  if (!response.ok) {
    throw await toApiError(response)
  }
  if (response.status === 204) {
    return undefined as T
  }
  return (await response.json()) as T
}

export function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  return apiFetch<T>(path, { signal })
}

export function post<T>(path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  return apiFetch<T>(path, { method: 'POST', body: body ?? {}, signal })
}

export function patch<T>(path: string, body: unknown, signal?: AbortSignal): Promise<T> {
  return apiFetch<T>(path, { method: 'PATCH', body, signal })
}

export function del<T>(path: string, signal?: AbortSignal): Promise<T> {
  return apiFetch<T>(path, { method: 'DELETE', signal })
}

async function toApiError(response: Response): Promise<ApiError> {
  const fallbackTitle = response.statusText || `HTTP ${response.status}`
  try {
    const problem = await response.json()
    const errors: FieldError[] | null = Array.isArray(problem.errors) ? problem.errors : null
    return new ApiError(
      response.status,
      typeof problem.title === 'string' ? problem.title : fallbackTitle,
      typeof problem.detail === 'string' ? problem.detail : null,
      errors,
    )
  } catch {
    // The dev proxy answers 502 with a plain-text body when the backend is down
    if (GATEWAY_STATUSES.includes(response.status)) {
      return new ApiError(0, 'Network error', 'Could not reach the server')
    }
    return new ApiError(response.status, fallbackTitle)
  }
}
