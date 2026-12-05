import { imageUrl } from '../utils/media'

interface PostImageProps {
  media: Record<string, string>
  alt: string
}

/** Shows the post's image lazily; renders nothing if there is no rendition. */
export default function PostImage({ media, alt }: PostImageProps) {
  const url = imageUrl(media)
  if (!url) {
    return null
  }
  return <img className="post-image" src={url} alt={alt} loading="lazy" />
}
