import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { getErrorMessage } from '../api/ApiError'
import { usePostPages } from '../api/usePostPages'
import ErrorMessage from '../components/ErrorMessage'
import PostCard from '../components/PostCard'

export default function FeedPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const feed = usePostPages('/v1/feed')
  // The "Posted" notice arrives in the router state from the new post page and is shown once
  const [posted] = useState(() => (location.state as { posted?: boolean } | null)?.posted === true)

  useEffect(() => {
    if (posted) {
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [posted, navigate, location.pathname])

  return (
    <section>
      <div className="page-title">
        <h1>Feed</h1>
        <button type="button" onClick={feed.reload} disabled={feed.refreshing || feed.items === null}>
          {feed.refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>
      {posted && <p role="status" className="notice">Posted. It can take a moment to show up in the feed; press Refresh.</p>}

      {feed.items === null && feed.error === null && <p>Loading...</p>}
      {feed.items === null && feed.error !== null && (
        <div>
          <ErrorMessage error={feed.error} />
          <button type="button" onClick={feed.reload}>
            Retry
          </button>
        </div>
      )}
      {feed.items !== null && feed.error !== null && <ErrorMessage error={feed.error} />}
      {feed.items !== null && feed.items.length === 0 && (
        <p>Your feed is empty. Follow someone or post something.</p>
      )}
      {feed.items?.map((post) => (
        <PostCard key={post.postId} post={post} />
      ))}
      {feed.moreError !== null && (
        <p role="alert" className="error">
          {getErrorMessage(feed.moreError)}
        </p>
      )}
      {feed.nextCursor !== null && (
        <button type="button" onClick={feed.loadMore} disabled={feed.loadingMore}>
          {feed.loadingMore ? 'Loading...' : 'Load more'}
        </button>
      )}
    </section>
  )
}
