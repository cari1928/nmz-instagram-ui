import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { getErrorMessage } from '../api/ApiError'
import {
  ALLOWED_TYPES,
  MAX_CAPTION_LENGTH,
  MAX_IMAGE_BYTES,
  completeUpload,
  createPost,
  createUpload,
  putToStorage,
} from '../api/uploads'
import TextAreaField from '../components/TextAreaField'

/** What has been done so far for the current submit attempt, so a retry continues from the failed step. */
interface Attempt {
  idempotencyKey: string
  uploadId?: string
  uploadUrl?: string
  expiresAt?: number
  stored: boolean
  mediaId?: string
}

function newAttempt(): Attempt {
  return { idempotencyKey: crypto.randomUUID(), stored: false }
}

function checkFile(file: File | null): string | null {
  if (!file) {
    return 'Choose an image first'
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return 'Only JPEG and PNG images are allowed'
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'The image is larger than 10 MB'
  }
  return null
}

export default function NewPostPage() {
  const navigate = useNavigate()
  const [file, setFile] = useState<File | null>(null)
  const [caption, setCaption] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [stepText, setStepText] = useState<string | null>(null)
  const [failure, setFailure] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const attempt = useRef<Attempt | null>(null)
  const running = useRef(false)

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  const captionTooLong = caption.length > MAX_CAPTION_LENGTH
  // Once an attempt has started, the inputs stay as they were so a retry sends the same post
  const locked = busy || attempt.current !== null

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    attempt.current = null
    setFailure(null)
    const chosen = event.target.files?.[0] ?? null
    setFile(chosen)
    setFormError(chosen ? checkFile(chosen) : null)
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (running.current) {
      return
    }
    const problem = checkFile(file)
    if (problem) {
      setFormError(problem)
      return
    }
    if (captionTooLong) {
      return
    }
    setFormError(null)
    attempt.current = newAttempt()
    void run()
  }

  /** Runs the steps that are not done yet; on failure it stops and remembers where. */
  async function run() {
    const current = attempt.current
    if (!current || !file || running.current) {
      return
    }
    running.current = true
    setBusy(true)
    setFailure(null)
    let step = 'Requesting upload...'
    try {
      if (!current.uploadId) {
        setStepText(step)
        const upload = await createUpload(file)
        current.uploadId = upload.uploadId
        current.uploadUrl = upload.uploadUrl
        current.expiresAt = Date.parse(upload.expiresAt)
        current.stored = false
      }
      if (!current.stored) {
        step = 'Uploading...'
        setStepText(step)
        await putToStorage(current.uploadUrl!, file)
        current.stored = true
      }
      if (!current.mediaId) {
        step = 'Processing image...'
        setStepText(step)
        current.mediaId = (await completeUpload(current.uploadId)).mediaId
      }
      step = 'Publishing...'
      setStepText(step)
      await createPost(current.mediaId, caption, current.idempotencyKey)
      attempt.current = null
      navigate('/', { state: { posted: true } })
    } catch (e) {
      if (!current.stored && current.expiresAt !== undefined && Date.now() > current.expiresAt) {
        // The signed URL has expired, so the retry starts again from step 1
        current.uploadId = undefined
      }
      setFailure(`${step.replace('...', '')} failed: ${getErrorMessage(e)}`)
      setStepText(null)
    } finally {
      running.current = false
      setBusy(false)
    }
  }

  function startOver() {
    attempt.current = null
    setFailure(null)
    setStepText(null)
  }

  return (
    <section>
      <h1>New post</h1>
      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="photo">Photo (JPEG or PNG, up to 10 MB)</label>
          <input id="photo" type="file" accept="image/jpeg,image/png" onChange={handleFileChange} disabled={locked} />
        </div>
        {previewUrl && <img className="preview" src={previewUrl} alt="Preview of the chosen file" />}
        <TextAreaField
          label="Caption"
          value={caption}
          disabled={locked}
          hint={`${caption.length}/${MAX_CAPTION_LENGTH}`}
          hintIsError={captionTooLong}
          onChange={(e) => setCaption(e.target.value)}
        />
        {formError && (
          <p role="alert" className="error">
            {formError}
          </p>
        )}
        {stepText && <p role="status">{stepText}</p>}
        {failure && (
          <p role="alert" className="error">
            {failure}
          </p>
        )}
        <div className="actions">
          {failure ? (
            <>
              <button type="button" onClick={() => void run()} disabled={busy}>
                Retry
              </button>
              <button type="button" onClick={startOver} disabled={busy}>
                Start over
              </button>
            </>
          ) : (
            <button type="submit" disabled={locked || captionTooLong}>
              {busy ? 'Posting...' : 'Post'}
            </button>
          )}
        </div>
      </form>
    </section>
  )
}
