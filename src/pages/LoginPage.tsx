import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ApiError, getErrorMessage } from '../api/ApiError'
import { post } from '../api/client'
import type { LoginResponse } from '../api/types'
import { useAuth } from '../auth/useAuth'
import DevSeedHint from '../components/DevSeedHint'
import FormField from '../components/FormField'
import SubmitButton from '../components/SubmitButton'

export default function LoginPage() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const submitting = useRef(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (submitting.current) {
      return
    }
    submitting.current = true
    setPending(true)
    setError(null)
    try {
      const response = await post<LoginResponse>('/v1/auth/login', { email, password })
      // The route guard then sends the user back to the page they came from, or to /
      login(response.accessToken)
    } catch (e) {
      setError(e instanceof ApiError && e.status === 401 ? 'Invalid email or password' : getErrorMessage(e))
      submitting.current = false
      setPending(false)
    }
  }

  return (
    <section>
      <h1>Log in</h1>
      <form onSubmit={handleSubmit} noValidate>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <FormField label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <FormField
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <SubmitButton pending={pending} pendingText="Logging in...">
          Log in
        </SubmitButton>
      </form>
      <p>
        No account yet? <Link to="/register">Register</Link>
      </p>
      {import.meta.env.DEV && (
        <DevSeedHint
          onPick={(pickedEmail, pickedPassword) => {
            setEmail(pickedEmail)
            setPassword(pickedPassword)
          }}
        />
      )}
    </section>
  )
}
