/** Public URL of the 1080 rendition, or any rendition present; undefined if the post has none. */
export function imageUrl(media: Record<string, string>): string | undefined {
  return media['1080'] ?? Object.values(media)[0]
}
