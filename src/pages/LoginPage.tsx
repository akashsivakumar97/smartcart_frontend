import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthCard, PasswordField } from '@/components/auth/AuthCard'
import { PageContainer } from '@/components/layout/Layout'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/TextField'
import { useAuth } from '@/hooks/useAuth'
import { validateEmail, validatePassword } from '@/lib/validation'
import { DEMO_CREDENTIALS } from '@/services/authService'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({})
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const next = { email: validateEmail(email), password: validatePassword(password) }
    setErrors(next)
    if (next.email || next.password) return
    setSubmitting(true)
    try {
      await login(email.trim(), password)
      navigate('/')
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : 'Sign in failed' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PageContainer className="pt-10">
      <AuthCard
        title="Welcome back"
        subtitle="Sign in to see your recommendations and M-Wallet."
        footer={
          <>
            New to SmartCart?{' '}
            <Link to="/register" className="font-semibold text-accent hover:underline">
              Create an account
            </Link>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
          <TextField id="email" label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} maxLength={254} />
          <PasswordField id="password" label="Password" autoComplete="current-password" value={password} onChange={setPassword} error={errors.password} />
          {errors.form && (
            <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 text-sm font-medium text-danger">
              {errors.form}
            </p>
          )}
          <Button type="submit" size="lg" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </Button>
          <button
            type="button"
            onClick={() => {
              setEmail(DEMO_CREDENTIALS.email)
              setPassword(DEMO_CREDENTIALS.password)
              setErrors({})
            }}
            className="rounded-2xl bg-surface px-4 py-3 text-left text-sm text-muted transition hover:bg-accent-soft"
          >
            <span className="font-semibold text-foreground">Use demo account</span> — {DEMO_CREDENTIALS.email}
          </button>
        </form>
      </AuthCard>
    </PageContainer>
  )
}
