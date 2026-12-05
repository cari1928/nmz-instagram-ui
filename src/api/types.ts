// Response shapes shared by the pages, following endpoints.md.

export interface LoginResponse {
  accessToken: string
  expiresIn: number
}

export interface RegisterResponse {
  userId: string
  username: string
}

/** Response of GET and PATCH /v1/users/me. */
export interface MyProfile {
  id: string
  username: string
  email: string
  fullName: string | null
  bio: string | null
  avatarUrl: string | null
  followerCount: number
  followingCount: number
}

/** Response of GET /v1/users/{userId}. */
export interface UserProfile {
  id: string
  username: string
  fullName: string | null
  bio: string | null
  avatarUrl: string | null
  followerCount: number
  followingCount: number
  isFollowedByMe: boolean
}

export interface AuthorSummary {
  id: string
  username: string
  avatarUrl: string | null
}

export interface FollowResponse {
  following: boolean
}

export interface PostItem {
  postId: string
  author: AuthorSummary
  /** Image URLs by width, for example "640" and "1080". */
  media: Record<string, string>
  caption: string | null
  createdAt: string
}

/** Response of GET /v1/feed and GET /v1/users/{userId}/posts. */
export interface PostPage {
  items: PostItem[]
  nextCursor: string | null
}

/** Response of the followers and following lists. */
export interface UserPage {
  users: AuthorSummary[]
  nextCursor: string | null
}

/** Response of POST /v1/media/uploads. */
export interface CreateUploadResponse {
  uploadId: string
  uploadUrl: string
  expiresAt: string
}

/** Response of POST /v1/media/uploads/{uploadId}/complete. */
export interface CompleteUploadResponse {
  mediaId: string
  status: string
}

/** Response of POST /v1/posts. */
export interface CreatePostResponse {
  postId: string
  status: string
  createdAt: string
}
