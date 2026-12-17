import { useState } from 'react'
import { cn } from '@/lib/utils'
import type { Product } from '@/types'

const VIEWS = [
  { label: 'Front view', className: 'object-cover' },
  { label: 'Detail view', className: 'object-cover scale-[1.6] object-[60%_40%]' },
  { label: 'Close-up', className: 'object-cover scale-[2.2] object-[40%_60%]' },
  { label: 'Full product', className: 'object-contain p-8' },
]

export function ImageGallery({ product }: { product: Product }) {
  const [active, setActive] = useState(0)

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row lg:sticky lg:top-36 lg:self-start">
      <div className="flex gap-3 sm:flex-col" role="tablist" aria-label="Product images">
        {VIEWS.map((view, i) => (
          <button
            key={view.label}
            type="button"
            role="tab"
            aria-selected={active === i}
            aria-label={view.label}
            onClick={() => setActive(i)}
            className={cn('size-16 shrink-0 overflow-hidden rounded-xl border-2 bg-surface transition sm:size-20', active === i ? 'border-foreground' : 'border-transparent opacity-70 hover:opacity-100')}
          >
            <img src={product.image} alt="" className={cn('size-full', view.className)} />
          </button>
        ))}
      </div>
      <div className="relative aspect-square flex-1 overflow-hidden rounded-3xl bg-surface" role="tabpanel">
        <img src={product.image} alt={`${product.name} — ${VIEWS[active].label.toLowerCase()}`} className={cn('size-full transition duration-500', VIEWS[active].className)} />
      </div>
    </div>
  )
}
