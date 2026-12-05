import { Link } from 'react-router'
import type { PostItem } from '../api/types'
import { relativeTime } from '../utils/relativeTime'
import Avatar from './Avatar'
import PostImage from './PostImage'

/** One post of the feed: author, image, caption (plain text) and time. */
export default function PostCard({ post }: { post: PostItem }) {
  const { author } = post
  return (
    <article className="post-card">
      <Link to={`/users/${author.id}`} className="user-entry">
        <Avatar username={author.username} />
        <strong>@{author.username}</strong>
      </Link>
      <PostImage media={post.media} alt={post.caption || `Photo by @${author.username}`} />
      {post.caption && <p className="caption">{post.caption}</p>}
      <time className="hint" dateTime={post.createdAt} title={new Date(post.createdAt).toLocaleString()}>
        {relativeTime(post.createdAt)}
      </time>
    </article>
  )
}
