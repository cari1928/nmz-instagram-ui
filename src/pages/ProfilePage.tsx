import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ApiError, getErrorMessage, isAbortError } from '../api/ApiError'
import { get } from '../api/client'
import type { MyProfile, UserProfile } from '../api/types'
import { useAuth } from '../auth/useAuth'
import Avatar from '../components/Avatar'
import FollowButton from '../components/FollowButton'
import ProfilePosts from '../components/ProfilePosts'
import EditProfileForm from './EditProfileForm'

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; error: unknown }
  | { status: 'ready'; own: true; profile: MyProfile }
  | { status: 'ready'; own: false; profile: UserProfile }

/** Reads the id from the route; the content is keyed by it, so every profile starts from a clean state. */
export default function ProfilePage() {
  const { userId = '' } = useParams()
  return <ProfileContent key={userId} userId={userId} />
}

function ProfileContent({ userId }: { userId: string }) {
  const { userId: myId } = useAuth()
  const own = userId === myId
  const [state, setState] = useState<LoadState>({ status: 'loading' })
  const [editing, setEditing] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const request = own
      ? get<MyProfile>('/v1/users/me', controller.signal).then((profile): LoadState => ({ status: 'ready', own: true, profile }))
      : get<UserProfile>(`/v1/users/${userId}`, controller.signal).then(
          (profile): LoadState => ({ status: 'ready', own: false, profile }),
        )
    request.then(setState, (error) => {
      if (!isAbortError(error)) {
        setState({ status: 'error', error })
      }
    })
    return () => controller.abort()
  }, [userId, own, attempt])

  /** Reloads another user's profile after a follow change, keeping the page on screen meanwhile. */
  async function reloadOther() {
    const profile = await get<UserProfile>(`/v1/users/${userId}`)
    setState({ status: 'ready', own: false, profile })
  }

  function retry() {
    setState({ status: 'loading' })
    setAttempt((n) => n + 1)
  }

  if (state.status === 'loading') {
    return <p>Loading...</p>
  }
  if (state.status === 'error') {
    return <ProfileError error={state.error} onRetry={retry} />
  }

  const { profile } = state
  return (
    <section className="profile">
      <header className="profile-header">
        <Avatar username={profile.username} size={80} />
        <div>
          <h1>@{profile.username}</h1>
          {profile.fullName && <p className="full-name">{profile.fullName}</p>}
          {profile.bio && <p className="bio">{profile.bio}</p>}
          <p className="counts">
            <Link to={`/users/${userId}/followers`}>
              <strong>{profile.followerCount}</strong> followers
            </Link>{' '}
            <Link to={`/users/${userId}/following`}>
              <strong>{profile.followingCount}</strong> following
            </Link>
          </p>
          {!state.own && (
            <FollowButton userId={userId} following={state.profile.isFollowedByMe} onChanged={reloadOther} />
          )}
        </div>
      </header>

      {state.own &&
        (editing ? (
          <EditProfileForm
            profile={state.profile}
            onCancel={() => setEditing(false)}
            onSaved={(saved) => {
              setState({ status: 'ready', own: true, profile: saved })
              setEditing(false)
            }}
          />
        ) : (
          <button type="button" onClick={() => setEditing(true)}>
            Edit profile
          </button>
        ))}

      <div className="profile-posts">
        <ProfilePosts userId={userId} />
      </div>
    </section>
  )
}

function ProfileError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  if (error instanceof ApiError && error.status === 404) {
    return <p role="alert" className="error">User not found</p>
  }
  if (error instanceof ApiError && error.status === 400) {
    return <p role="alert" className="error">Invalid user id</p>
  }
  return (
    <div>
      <p role="alert" className="error">{getErrorMessage(error)}</p>
      <button type="button" onClick={onRetry}>
        Retry
      </button>
    </div>
  )
}
