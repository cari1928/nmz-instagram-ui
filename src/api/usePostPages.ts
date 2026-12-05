import { useEffect, useState } from 'react'
import { isAbortError } from './ApiError'
import { get } from './client'
import type { PostItem, PostPage } from './types'

const PAGE_SIZE = 20

interface PagesState {
  items: PostItem[] | null
  nextCursor: string | null
  error: unknown
}

/**
 * Loads a list of posts page by page (the feed and a user's posts have the same shape).
 * Use it in a component keyed by the path, so a new path starts from a clean state.
 */
export function usePostPages(path: string) {
  const [state, setState] = useState<PagesState>({ items: null, nextCursor: null, error: null })
  const [reloads, setReloads] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [moreError, setMoreError] = useState<unknown>(null)

  useEffect(() => {
    const controller = new AbortController()
    get<PostPage>(`${path}?limit=${PAGE_SIZE}`, controller.signal).then(
      (page) => {
        setState({ items: page.items, nextCursor: page.nextCursor, error: null })
        setRefreshing(false)
      },
      (error) => {
        if (!isAbortError(error)) {
          setState((current) => ({ ...current, error }))
          setRefreshing(false)
        }
      },
    )
    return () => controller.abort()
  }, [path, reloads])

  /** Reloads the first page; what is on screen stays until the new page arrives. */
  function reload() {
    setRefreshing(true)
    setMoreError(null)
    setState((current) => ({ ...current, error: null }))
    setReloads((n) => n + 1)
  }

  async function loadMore() {
    if (loadingMore || state.nextCursor === null) {
      return
    }
    setLoadingMore(true)
    setMoreError(null)
    try {
      const page = await get<PostPage>(`${path}?limit=${PAGE_SIZE}&cursor=${encodeURIComponent(state.nextCursor)}`)
      setState((current) => {
        const seen = new Set((current.items ?? []).map((p) => p.postId))
        const fresh = page.items.filter((p) => !seen.has(p.postId))
        return { items: [...(current.items ?? []), ...fresh], nextCursor: page.nextCursor, error: null }
      })
    } catch (e) {
      setMoreError(e)
    } finally {
      setLoadingMore(false)
    }
  }

  return { ...state, refreshing, loadingMore, moreError, reload, loadMore }
}
