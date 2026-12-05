import { useRef, useState, type FormEvent } from 'react'
import { ApiError, getErrorMessage } from '../api/ApiError'
import { patch } from '../api/client'
import type { MyProfile } from '../api/types'
import FormField from '../components/FormField'
import SubmitButton from '../components/SubmitButton'
import TextAreaField from '../components/TextAreaField'

const FULL_NAME_MAX = 100
const BIO_MAX = 150

interface EditProfileFormProps {
  profile: MyProfile
  onSaved: (profile: MyProfile) => void
  onCancel: () => void
}

/** Edits the full name and bio of the signed-in user; only the fields that changed are sent. */
export default function EditProfileForm({ profile, onSaved, onCancel }: EditProfileFormProps) {
  const [fullName, setFullName] = useState(profile.fullName ?? '')
  const [bio, setBio] = useState(profile.bio ?? '')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const submitting = useRef(false)

  const tooLong = fullName.length > FULL_NAME_MAX || bio.length > BIO_MAX

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (submitting.current || tooLong) {
      return
    }
    const changes: { fullName?: string; bio?: string } = {}
    if (fullName !== (profile.fullName ?? '')) {
      changes.fullName = fullName
    }
    if (bio !== (profile.bio ?? '')) {
      changes.bio = bio
    }
    if (Object.keys(changes).length === 0) {
      onCancel()
      return
    }

    submitting.current = true
    setPending(true)
    setFieldErrors({})
    setFormError(null)
    try {
      onSaved(await patch<MyProfile>('/v1/users/me', changes))
    } catch (e) {
      if (e instanceof ApiError && e.errors) {
        setFieldErrors(Object.fromEntries(e.errors.map((x) => [x.field, x.message])))
      } else {
        setFormError(getErrorMessage(e))
      }
      submitting.current = false
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="edit-profile">
      {formError && (
        <p role="alert" className="error">
          {formError}
        </p>
      )}
      <FormField
        label="Full name"
        type="text"
        value={fullName}
        error={fieldErrors.fullName}
        hint={`${fullName.length}/${FULL_NAME_MAX}`}
        hintIsError={fullName.length > FULL_NAME_MAX}
        onChange={(e) => setFullName(e.target.value)}
      />
      <TextAreaField
        label="Bio"
        value={bio}
        error={fieldErrors.bio}
        hint={`${bio.length}/${BIO_MAX}`}
        hintIsError={bio.length > BIO_MAX}
        onChange={(e) => setBio(e.target.value)}
      />
      <div className="actions">
        <SubmitButton pending={pending || tooLong} pendingText={tooLong ? 'Too long' : 'Saving...'}>
          Save
        </SubmitButton>
        <button type="button" onClick={onCancel} disabled={pending}>
          Cancel
        </button>
      </div>
    </form>
  )
}
