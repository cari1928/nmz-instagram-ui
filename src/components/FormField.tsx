import { useId, type InputHTMLAttributes } from 'react'

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string | null
  /** Shown under the field, for example a character counter. */
  hint?: string
  hintIsError?: boolean
}

/** A labelled input with its error text underneath. */
export default function FormField({ label, error, hint, hintIsError, ...inputProps }: FormFieldProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-invalid={error ? true : undefined} aria-describedby={error ? errorId : undefined} {...inputProps} />
      {hint && <p className={hintIsError ? 'error field-error' : 'hint'}>{hint}</p>}
      {error && (
        <p id={errorId} className="error field-error">
          {error}
        </p>
      )}
    </div>
  )
}
