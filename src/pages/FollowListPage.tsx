import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { ApiError, getErrorMessage, isAbortError } from '../api/ApiError'
import { get } from '../api/client'
import type { AuthorSummary, UserPage, UserProfile } from '../api/types'
import Avatar from '../components/Avatar'

export type ListKind = 'followers' | 'following'

const EMPTY_TEXT: Record<ListKind, string> = {
  followers: 'No followers yet',
  following: 'Not following anyone',
}

/** Serves both list routes; keyed by user, kind and limit so switching between them starts clean. */
export default function FollowListPage({ kind }: { kind: ListKind }) {
  const { userId = '' } = useParams()
  const [searchParams] = useSearchParams()
  const limit = searchParams.get('limit')
  return <FollowList key={`${userId}/${kind}/${limit}`} userId={userId} kind={kind} limit={limit} />
}

interface ListState {
  owner: UserProfile | null
  users: AuthorSummary[]
  nextCursor: string | null
  loading: boolean
  error: unknown
}

function FollowList({ userId, kind, limit }: { userId: string; kind: ListKind; limit: string | null }) {
  const [state, setState] = useState<ListState>({ owner: null, users: [], nextCursor: null, loading: true, error: null })
  const [loadingMore, setLoadingMore] = useState(false)
  const [moreError, setMoreError] = useState<unknown>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    Promise.all([
      get<UserProfile>(`/v1/users/${userId}`, controller.signal),
      get<UserPage>(listPath(userId, kind, limit, null), controller.signal),
    ]).then(
      ([owner, page]) =>
        setState({ owner, users: page.users, nextCursor: page.nextCursor, loading: false, error: null }),
      (error) => {
        if (!isAbortError(error)) {
          setState({ owner: null, users: [], nextCursor: null, loading: false, error })
        }
      },
    )
    return () => controller.abort()
  }, [userId, kind, limit, attempt])

  async function loadMore() {
    if (loadingMore || state.nextCursor === null) {
      return
    }
    setLoadingMore(true)
    setMoreError(null)
    try {
      const page = await get<UserPage>(listPath(userId, kind, limit, state.nextCursor))
      setState((current) => ({ ...current, users: [...current.users, ...page.users], nextCursor: page.nextCursor }))
    } catch (e) {
      setMoreError(e)
    } finally {
      setLoadingMore(false)
    }
  }

  if (state.loading) {
    return <p>Loading...</p>
  }
  if (state.error) {
    if (state.error instanceof ApiError && state.error.status === 404) {
      return <p role="alert" className="error">User not found</p>
    }
    if (state.error instanceof ApiError && state.error.status === 400) {
      return <p role="alert" className="error">Invalid user id</p>
    }
    return (
      <div>
        <p role="alert" className="error">{getErrorMessage(state.error)}</p>
        <button type="button" onClick={() => { setState({ ...state, loading: true, error: null }); setAttempt((n) => n + 1) }}>
          Retry
        </button>
      </div>
    )
  }

  return (
    <section>
      <h1>
        {kind === 'followers' ? 'Followers' : 'Following'} of @{state.owner?.username}
      </h1>
      <p>
        <Link to={`/users/${userId}`}>Back to profile</Link>
      </p>
      {state.users.length === 0 ? (
        <p>{EMPTY_TEXT[kind]}</p>
      ) : (
        <ul className="user-list">
          {state.users.map((user) => (
            <li key={user.id}>
              <Link to={`/users/${user.id}`} className="user-entry">
                <Avatar username={user.username} />
                <span>@{user.username}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {moreError !== null && (
        <p role="alert" className="error">
          {getErrorMessage(moreError)}
        </p>
      )}
      {state.nextCursor !== null && (
        <button type="button" onClick={loadMore} disabled={loadingMore}>
          {loadingMore ? 'Loading...' : 'Load more'}
        </button>
      )}
    </section>
  )
}

function listPath(userId: string, kind: ListKind, limit: string | null, cursor: string | null): string {
  const query = new URLSearchParams()
  if (limit) {
    query.set('limit', limit)
  }
  if (cursor) {
    query.set('cursor', cursor)
  }
  const text = query.toString()
  return `/v1/users/${userId}/${kind}${text ? `?${text}` : ''}`
}
