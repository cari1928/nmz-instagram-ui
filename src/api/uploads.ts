import { ApiError } from './ApiError'
import { apiFetch, post } from './client'
import type { CompleteUploadResponse, CreatePostResponse, CreateUploadResponse } from './types'

export const ALLOWED_TYPES = ['image/jpeg', 'image/png']
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024
export const MAX_CAPTION_LENGTH = 2200

/** Step 1: asks the backend for a pre-signed upload URL for this file. */
export function createUpload(file: File): Promise<CreateUploadResponse> {
  return post('/v1/media/uploads', { contentType: file.type, sizeBytes: file.size })
}

/**
 * Step 2: sends the file straight to S3. This deliberately does not use the API client: the URL is already
 * signed, so no Authorization header may be added and the request does not go through the dev proxy.
 */
export async function putToStorage(uploadUrl: string, file: File): Promise<void> {
  let response: Response
  try {
    response = await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file })
  } catch {
    // A blocked cross-origin request (bucket CORS) and a network failure look the same to the page
    throw new ApiError(0, 'Upload to storage failed', 'Upload to storage failed. If the console shows a CORS error, check the bucket CORS rule.')
  }
  if (!response.ok) {
    throw new ApiError(response.status, 'Upload to storage failed', `Upload to storage failed (${response.status})`)
  }
}

/** Step 3: tells the backend the file is uploaded; it creates the rendition during this call. */
export function completeUpload(uploadId: string): Promise<CompleteUploadResponse> {
  return post(`/v1/media/uploads/${uploadId}/complete`)
}

/** Step 4: publishes the post. The same idempotency key always gives back the same post. */
export function createPost(mediaId: string, caption: string, idempotencyKey: string): Promise<CreatePostResponse> {
  return apiFetch('/v1/posts', {
    method: 'POST',
    body: { mediaId, caption },
    headers: { 'Idempotency-Key': idempotencyKey },
  })
}
