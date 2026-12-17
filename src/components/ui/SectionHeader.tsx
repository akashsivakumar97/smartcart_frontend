import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

interface SectionHeaderProps {
  eyebrow?: string
  title: string
  description?: string
  action?: { label: string; to: string }
}

export function SectionHeader({ eyebrow, title, description, action }: SectionHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex max-w-2xl flex-col gap-2">
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">{eyebrow}</p>}
        <h2 className="font-display text-2xl font-bold tracking-tight text-balance text-foreground sm:text-3xl">{title}</h2>
        {description && <p className="leading-relaxed text-pretty text-muted">{description}</p>}
      </div>
      {action && (
        <Link to={action.to} className="group inline-flex items-center gap-1.5 text-sm font-semibold text-foreground hover:text-accent">
          {action.label}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  )
}
