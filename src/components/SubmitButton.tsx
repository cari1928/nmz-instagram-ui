import type { ReactNode } from 'react'

interface SubmitButtonProps {
  pending: boolean
  children: ReactNode
  pendingText?: string
}

/** Submit button that is disabled while the request runs. */
export default function SubmitButton({ pending, children, pendingText = 'Please wait...' }: SubmitButtonProps) {
  return (
    <button type="submit" disabled={pending}>
      {pending ? pendingText : children}
    </button>
  )
}
