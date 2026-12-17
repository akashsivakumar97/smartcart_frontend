import { cn, formatPrice } from '@/lib/utils'

export function PriceTag({ price, originalPrice, size = 'md', className }: { price: number; originalPrice?: number; size?: 'md' | 'lg'; className?: string }) {
  const onSale = originalPrice !== undefined && originalPrice > price
  return (
    <div className={cn('flex items-baseline gap-2', className)}>
      <span className={cn('font-display font-bold text-foreground', size === 'lg' ? 'text-3xl' : 'text-lg')}>{formatPrice(price)}</span>
      {onSale && (
        <span className={cn('text-muted line-through', size === 'lg' ? 'text-base' : 'text-sm')}>
          <span className="sr-only">Original price </span>
          {formatPrice(originalPrice)}
        </span>
      )}
    </div>
  )
}
