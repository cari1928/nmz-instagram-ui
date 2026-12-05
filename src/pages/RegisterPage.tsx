import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ApiError, getErrorMessage } from '../api/ApiError'
import { post } from '../api/client'
import type { LoginResponse, RegisterResponse } from '../api/types'
import { useAuth } from '../auth/useAuth'
import FormField from '../components/FormField'
import SubmitButton from '../components/SubmitButton'

type Field = 'username' | 'email' | 'password'
type FieldErrors = Partial<Record<Field, string>>

const USERNAME_PATTERN = /^[a-z0-9._]{3,30}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** The same rules the backend applies; the backend still has the last word. */
function validate(username: string, email: string, password: string): FieldErrors {
  const errors: FieldErrors = {}
  if (!USERNAME_PATTERN.test(username)) {
    errors.username = '3 to 30 characters: lowercase letters, digits, "." and "_"'
  }
  if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address'
  }
  if (password.length < 8 || password.length > 72) {
    errors.password = 'Between 8 and 72 characters'
  }
  return errors
}

export default function RegisterPage() {
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const submitting = useRef(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (submitting.current) {
      return
    }
    const errors = validate(username, email, password)
    setFieldErrors(errors)
    setFormError(null)
    if (Object.keys(errors).length > 0) {
      return
    }

    submitting.current = true
    setPending(true)
    try {
      await post<RegisterResponse>('/v1/auth/register', { username, email, password })
    } catch (e) {
      showRegisterError(e)
      submitting.current = false
      setPending(false)
      return
    }
    try {
      // The register response has no token, so log in with the same credentials
      const response = await post<LoginResponse>('/v1/auth/login', { email, password })
      login(response.accessToken)
    } catch (e) {
      setFormError(`Your account was created, but logging in failed: ${getErrorMessage(e)}. Try the login page.`)
      submitting.current = false
      setPending(false)
    }
  }

  function showRegisterError(error: unknown) {
    if (error instanceof ApiError && error.errors) {
      const fromServer: FieldErrors = {}
      const other: string[] = []
      for (const { field, message } of error.errors) {
        if (field === 'username' || field === 'email' || field === 'password') {
          fromServer[field] = message
        } else {
          other.push(`${field}: ${message}`)
        }
      }
      setFieldErrors(fromServer)
      setFormError(other.length > 0 ? other.join('. ') : null)
      return
    }
    setFormError(getErrorMessage(error))
  }

  return (
    <section>
      <h1>Register</h1>
      <form onSubmit={handleSubmit} noValidate>
        {formError && (
          <p role="alert" className="error">
            {formError}
          </p>
        )}
        <FormField
          label="Username"
          type="text"
          autoComplete="username"
          value={username}
          error={fieldErrors.username}
          onChange={(e) => setUsername(e.target.value.toLowerCase())}
        />
        <FormField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          error={fieldErrors.email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <FormField
          label="Password"
          type="password"
          autoComplete="new-password"
          value={password}
          error={fieldErrors.password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <SubmitButton pending={pending} pendingText="Creating account...">
          Register
        </SubmitButton>
      </form>
      <p>
        Already registered? <Link to="/login">Log in</Link>
      </p>
    </section>
  )
}
