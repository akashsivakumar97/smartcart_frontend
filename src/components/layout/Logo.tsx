import { ShoppingCart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

export function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2" aria-label="SmartCart home">
      <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-accent-foreground">
        <ShoppingCart className="size-[18px]" strokeWidth={2.25} aria-hidden="true" />
      </span>
      <span className={cn('font-display text-lg font-extrabold tracking-tight', inverse ? 'text-background' : 'text-foreground')}>SmartCart</span>
    </Link>
  )
}
