import { useId, type TextareaHTMLAttributes } from 'react'

interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string | null
  /** Shown under the field, for example a character counter. */
  hint?: string
  hintIsError?: boolean
}

/** A labelled textarea with a hint and error text underneath. */
export default function TextAreaField({ label, error, hint, hintIsError, ...props }: TextAreaFieldProps) {
  const id = useId()

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <textarea id={id} rows={3} aria-invalid={error ? true : undefined} {...props} />
      {hint && <p className={hintIsError ? 'error field-error' : 'hint'}>{hint}</p>}
      {error && <p className="error field-error">{error}</p>}
    </div>
  )
}
