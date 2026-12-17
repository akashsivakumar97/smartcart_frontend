import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

interface QuantitySelectorProps {
  value: number
  max: number
  onChange: (value: number) => void
  label: string
  size?: 'sm' | 'md'
}

export function QuantitySelector({ value, max, onChange, label, size = 'md' }: QuantitySelectorProps) {
  const buttonClass = cn(
    'flex items-center justify-center rounded-full text-foreground transition hover:bg-surface disabled:opacity-35 disabled:hover:bg-transparent',
    size === 'sm' ? 'size-8' : 'size-10',
  )
  return (
    <div className={cn('inline-flex items-center rounded-full border border-border bg-background', size === 'sm' ? 'p-0.5' : 'p-1')} role="group" aria-label={label}>
      <button type="button" className={buttonClass} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
        <Minus className="size-4" />
      </button>
      <span className={cn('text-center text-sm font-semibold tabular-nums', size === 'sm' ? 'w-7' : 'w-9')} aria-live="polite">
        {value}
      </span>
      <button type="button" className={buttonClass} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">
        <Plus className="size-4" />
      </button>
    </div>
  )
}
