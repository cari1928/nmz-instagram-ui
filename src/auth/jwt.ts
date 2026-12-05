export interface TokenClaims {
  userId: string
  username: string
  /** Expiry in seconds since the epoch. */
  exp: number
}

/**
 * Reads the claims of a JWT without verifying it; the server is the only authority.
 * Returns null when the token is malformed or lacks the claims the app needs.
 */
export function decodeToken(token: string): TokenClaims | null {
  try {
    const payload = token.split('.')[1]
    if (!payload) {
      return null
    }
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
    const claims = JSON.parse(new TextDecoder().decode(bytes))
    if (typeof claims.sub !== 'string' || typeof claims.username !== 'string' || typeof claims.exp !== 'number') {
      return null
    }
    return { userId: claims.sub, username: claims.username, exp: claims.exp }
  } catch {
    return null
  }
}

/** True when the token decodes and has not expired yet. */
export function isUsable(token: string, nowMs: number = Date.now()): boolean {
  const claims = decodeToken(token)
  return claims !== null && claims.exp * 1000 > nowMs
}
