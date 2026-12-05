const KEY = 'instagram.token'

export function getStoredToken(): string | null {
  return localStorage.getItem(KEY)
}

export function storeToken(token: string): void {
  localStorage.setItem(KEY, token)
}

export function clearStoredToken(): void {
  localStorage.removeItem(KEY)
}
