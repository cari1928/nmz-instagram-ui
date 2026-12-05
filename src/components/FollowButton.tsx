import { useRef, useState } from 'react'
import { getErrorMessage } from '../api/ApiError'
import { del, post } from '../api/client'
import type { FollowResponse } from '../api/types'

interface FollowButtonProps {
  userId: string
  following: boolean
  /** Called after the server accepted the change; the page reloads the profile from here. */
  onChanged: () => Promise<void>
}

/** Follow or unfollow another user. The state shown always comes from the server, never from a local guess. */
export default function FollowButton({ userId, following, onChanged }: FollowButtonProps) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const busy = useRef(false)

  async function handleClick() {
    if (busy.current) {
      return
    }
    busy.current = true
    setPending(true)
    setError(null)
    try {
      const path = `/v1/users/${userId}/follow`
      await (following ? del<FollowResponse>(path) : post<FollowResponse>(path))
      await onChanged()
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      busy.current = false
      setPending(false)
    }
  }

  return (
    <div className="follow-action">
      <button type="button" onClick={handleClick} disabled={pending}>
        {following ? 'Unfollow' : 'Follow'}
      </button>
      {error && (
        <span role="alert" className="error">
          {error}
        </span>
      )}
    </div>
  )
}
