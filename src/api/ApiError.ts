export interface FieldError {
  field: string
  message: string
}

/**
 * Error thrown for every failed API call. Status 0 means the request never got a response
 * (backend stopped, network down); otherwise it carries the RFC 7807 fields of the response.
 */
export class ApiError extends Error {
  readonly status: number
  readonly title: string
  readonly detail: string | null
  /** Per-field messages the backend adds to validation failures. */
  readonly errors: FieldError[] | null

  constructor(status: number, title: string, detail: string | null = null, errors: FieldError[] | null = null) {
    super(detail ?? title)
    this.name = 'ApiError'
    this.status = status
    this.title = title
    this.detail = detail
    this.errors = errors
  }
}

/** True when the request was cancelled with an AbortSignal; pages should ignore these. */
export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

/** Turns anything that was thrown into text for the UI. */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.detail ?? error.title
  }
  if (error instanceof Error) {
    return error.message
  }
  return 'Something went wrong'
}
