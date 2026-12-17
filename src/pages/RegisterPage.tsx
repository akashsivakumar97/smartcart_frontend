import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthCard, PasswordField } from '@/components/auth/AuthCard'
import { PageContainer } from '@/components/layout/Layout'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/TextField'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'
import { passwordStrength, validateEmail, validateName, validateStrongPassword } from '@/lib/validation'

type Errors = Partial<Record<'name' | 'email' | 'password' | 'confirm' | 'terms' | 'form', string>>

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', terms: false })
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)
  const strength = passwordStrength(form.password)

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const next: Errors = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      password: validateStrongPassword(form.password),
      confirm: !form.confirm ? 'Confirm your password' : form.confirm !== form.password ? 'Passwords do not match' : undefined,
      terms: form.terms ? undefined : 'You must accept the terms',
    }
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    setSubmitting(true)
    try {
      await register(form.name.trim(), form.email.trim(), form.password)
      navigate('/')
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : 'Registration failed' })
    } finally {
      setSubmitting(false)
    }
  }

  const strengthColor = ['bg-danger', 'bg-danger', 'bg-accent/60', 'bg-accent'][strength.score]

  return (
    <PageContainer className="pt-10">
      <AuthCard
        title="Create your account"
        subtitle="Get personalized picks and a free M-Wallet."
        footer={
          <>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-accent hover:underline">
              Sign in
            </Link>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
          <TextField id="name" label="Full name" autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} error={errors.name} maxLength={60} />
          <TextField id="reg-email" label="Email" type="email" autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} error={errors.email} maxLength={254} />
          <PasswordField
            id="reg-password"
            label="Password"
            autoComplete="new-password"
            value={form.password}
            onChange={(v) => set('password', v)}
            error={errors.password}
            hint={
              form.password ? (
                <div className="flex items-center gap-2">
                  <div className="flex flex-1 gap-1" aria-hidden="true">
                    {[0, 1, 2].map((i) => (
                      <span key={i} className={cn('h-1 flex-1 rounded-full', i < strength.score ? strengthColor : 'bg-border')} />
                    ))}
                  </div>
                  <span>{strength.label}</span>
                </div>
              ) : (
                'At least 8 characters with a letter and a number'
              )
            }
          />
          <PasswordField id="confirm" label="Confirm password" autoComplete="new-password" value={form.confirm} onChange={(v) => set('confirm', v)} error={errors.confirm} />
          <div className="flex flex-col gap-1">
            <label className="flex items-start gap-2.5 text-sm text-muted">
              <input type="checkbox" checked={form.terms} onChange={(e) => set('terms', e.target.checked)} aria-invalid={errors.terms ? true : undefined} className="mt-0.5 size-4 accent-[var(--color-accent)]" />
              I agree to the Terms of Service and Privacy Policy
            </label>
            {errors.terms && <p className="text-xs font-medium text-danger">{errors.terms}</p>}
          </div>
          {errors.form && (
            <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 text-sm font-medium text-danger">
              {errors.form}
            </p>
          )}
          <Button type="submit" size="lg" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create account'}
          </Button>
        </form>
      </AuthCard>
    </PageContainer>
  )
}
