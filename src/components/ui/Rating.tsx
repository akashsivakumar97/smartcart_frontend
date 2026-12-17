import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Rating({ value, count, size = 'sm', className }: { value: number; count?: number; size?: 'sm' | 'md'; className?: string }) {
  const iconSize = size === 'sm' ? 'size-3.5' : 'size-4'
  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <span className="sr-only">{`Rated ${value} out of 5`}</span>
      <div className="flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => (
          <Star key={i} className={cn(iconSize, i < Math.round(value) ? 'fill-foreground text-foreground' : 'fill-border text-border')} />
        ))}
      </div>
      <span className={cn('text-muted', size === 'sm' ? 'text-xs' : 'text-sm')} aria-hidden="true">
        {value.toFixed(1)}
        {count !== undefined && ` (${count.toLocaleString()})`}
      </span>
      {count !== undefined && <span className="sr-only">{`from ${count} reviews`}</span>}
    </div>
  )
}
