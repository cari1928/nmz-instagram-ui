import { getErrorMessage } from '../api/ApiError'

/** Shows a thrown value as text, so a failed call never leaves a blank screen. */
export default function ErrorMessage({ error }: { error: unknown }) {
  return (
    <p role="alert" className="error">
      {getErrorMessage(error)}
    </p>
  )
}
