import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { CATEGORIES } from '@/data/products'
import { cn } from '@/lib/utils'
import type { ProductFilters } from '@/types'

const PRICE_PRESETS = [
  { label: 'Under $50', min: undefined, max: 50 },
  { label: '$50 – $150', min: 50, max: 150 },
  { label: '$150 – $500', min: 150, max: 500 },
  { label: '$500+', min: 500, max: undefined },
]

interface FilterPanelProps {
  filters: ProductFilters
  onChange: (changes: Record<string, string | undefined>) => void
}

export function FilterPanel({ filters, onChange }: FilterPanelProps) {
  const [min, setMin] = useState(filters.minPrice?.toString() ?? '')
  const [max, setMax] = useState(filters.maxPrice?.toString() ?? '')
  const [error, setError] = useState<string>()

  const applyPrice = (event: FormEvent) => {
    event.preventDefault()
    const minN = min === '' ? undefined : Number(min)
    const maxN = max === '' ? undefined : Number(max)
    if ((minN !== undefined && (!Number.isFinite(minN) || minN < 0)) || (maxN !== undefined && (!Number.isFinite(maxN) || maxN < 0))) {
      setError('Enter positive numbers')
      return
    }
    if (minN !== undefined && maxN !== undefined && minN > maxN) {
      setError('Min must be less than max')
      return
    }
    setError(undefined)
    onChange({ min: minN?.toString(), max: maxN?.toString() })
  }

  const setPreset = (preset: (typeof PRICE_PRESETS)[number]) => {
    setMin(preset.min?.toString() ?? '')
    setMax(preset.max?.toString() ?? '')
    setError(undefined)
    onChange({ min: preset.min?.toString(), max: preset.max?.toString() })
  }

  const radioClass = (active: boolean) =>
    cn('flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition', active ? 'bg-foreground font-medium text-background' : 'text-foreground hover:bg-surface')

  return (
    <div className="flex flex-col gap-8 lg:sticky lg:top-36">
      <fieldset className="flex flex-col gap-1">
        <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">Category</legend>
        <button type="button" className={radioClass(!filters.category)} aria-pressed={!filters.category} onClick={() => onChange({ category: undefined })}>
          All categories
        </button>
        {CATEGORIES.map((c) => (
          <button key={c.id} type="button" className={radioClass(filters.category === c.id)} aria-pressed={filters.category === c.id} onClick={() => onChange({ category: c.id })}>
            {c.label}
          </button>
        ))}
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">Price</legend>
        <div className="flex flex-wrap gap-2">
          {PRICE_PRESETS.map((p) => {
            const active = filters.minPrice === p.min && filters.maxPrice === p.max
            return (
              <button
                key={p.label}
                type="button"
                aria-pressed={active}
                onClick={() => setPreset(p)}
                className={cn('rounded-full border px-3 py-1.5 text-xs font-medium transition', active ? 'border-foreground bg-foreground text-background' : 'border-border text-foreground hover:border-foreground/40')}
              >
                {p.label}
              </button>
            )
          })}
        </div>
        <form onSubmit={applyPrice} className="flex flex-col gap-2" noValidate>
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="min-price">
              Minimum price
            </label>
            <input id="min-price" inputMode="decimal" placeholder="Min" value={min} onChange={(e) => setMin(e.target.value)} className="h-10 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-accent" />
            <span className="text-muted" aria-hidden="true">
              –
            </span>
            <label className="sr-only" htmlFor="max-price">
              Maximum price
            </label>
            <input id="max-price" inputMode="decimal" placeholder="Max" value={max} onChange={(e) => setMax(e.target.value)} className="h-10 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-accent" />
          </div>
          {error && (
            <p className="text-xs font-medium text-danger" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" variant="outline" size="sm">
            Apply price
          </Button>
        </form>
      </fieldset>
    </div>
  )
}
