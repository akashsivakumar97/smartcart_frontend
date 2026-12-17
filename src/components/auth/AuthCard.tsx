import { Eye, EyeOff } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { TextField } from '@/components/ui/TextField'

export function AuthCard({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-0 overflow-hidden rounded-3xl border border-border bg-background shadow-card md:grid-cols-2">
      <div className="relative hidden bg-surface md:block">
        <img src="/images/hero.png" alt="" className="absolute inset-0 size-full object-cover" />
      </div>
      <div className="flex flex-col gap-8 p-6 sm:p-10">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">{title}</h1>
          <p className="text-muted">{subtitle}</p>
        </div>
        {children}
        <p className="text-sm text-muted">{footer}</p>
      </div>
    </div>
  )
}

export function PasswordField(props: { id: string; label: string; value: string; onChange: (v: string) => void; error?: string; autoComplete: string; hint?: ReactNode }) {
  const [visible, setVisible] = useState(false)
  return (
    <TextField
      id={props.id}
      label={props.label}
      type={visible ? 'text' : 'password'}
      value={props.value}
      onChange={(e) => props.onChange(e.target.value)}
      error={props.error}
      hint={props.hint}
      autoComplete={props.autoComplete}
      maxLength={128}
      trailing={
        <button type="button" onClick={() => setVisible((v) => !v)} className="flex size-9 items-center justify-center rounded-full text-muted hover:text-foreground" aria-label={visible ? 'Hide password' : 'Show password'}>
          {visible ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
        </button>
      }
    />
  )
}
