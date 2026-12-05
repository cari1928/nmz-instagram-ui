import { getErrorMessage } from '../api/ApiError'
import { usePostPages } from '../api/usePostPages'
import { imageUrl } from '../utils/media'
import ErrorMessage from './ErrorMessage'
import PostImage from './PostImage'

/** The user's published posts as an image grid. Errors here never hide the profile header. */
export default function ProfilePosts({ userId }: { userId: string }) {
  // Keyed by user, so a different profile starts from a clean list and aborts the old request
  return <PostsGrid key={userId} userId={userId} />
}

function PostsGrid({ userId }: { userId: string }) {
  const posts = usePostPages(`/v1/users/${userId}/posts`)

  if (posts.items === null && posts.error === null) {
    return <p>Loading posts...</p>
  }
  if (posts.items === null) {
    return (
      <div>
        <ErrorMessage error={posts.error} />
        <button type="button" onClick={posts.reload}>
          Retry
        </button>
      </div>
    )
  }
  if (posts.items.length === 0) {
    return <p>No posts yet</p>
  }

  return (
    <div>
      <ul className="post-grid">
        {posts.items.map((post) => (
          <li key={post.postId}>
            <a href={imageUrl(post.media)} target="_blank" rel="noreferrer">
              <PostImage media={post.media} alt={post.caption || `Photo by @${post.author.username}`} />
            </a>
            {post.caption && <p className="caption">{post.caption}</p>}
          </li>
        ))}
      </ul>
      {posts.moreError !== null && (
        <p role="alert" className="error">
          {getErrorMessage(posts.moreError)}
        </p>
      )}
      {posts.nextCursor !== null && (
        <button type="button" onClick={posts.loadMore} disabled={posts.loadingMore}>
          {posts.loadingMore ? 'Loading...' : 'Load more'}
        </button>
      )}
    </div>
  )
}
