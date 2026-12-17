import { Check, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { PriceTag } from '@/components/ui/PriceTag'
import { Rating } from '@/components/ui/Rating'
import { useCart } from '@/hooks/useCart'
import { cn, discountPercent } from '@/lib/utils'
import type { Product } from '@/types'

interface ProductCardProps {
  product: Product
  badge?: string
  className?: string
}

export function ProductCard({ product, badge, className }: ProductCardProps) {
  const { addItem } = useCart()
  const [justAdded, setJustAdded] = useState(false)
  const discount = discountPercent(product.price, product.originalPrice)
  const outOfStock = product.stock === 0

  const handleAdd = () => {
    addItem(product)
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 1400)
  }

  return (
    <article className={cn('group flex flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lg', className)}>
      <Link to={`/products/${product.id}`} className="relative block aspect-square overflow-hidden bg-surface" tabIndex={-1} aria-hidden="true">
        <img src={product.image} alt="" loading="lazy" className={cn('size-full object-cover transition duration-500 group-hover:scale-[1.04]', outOfStock && 'opacity-60')} />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {badge && <span className="rounded-full bg-background px-2.5 py-1 text-xs font-semibold text-foreground shadow-card">{badge}</span>}
          {discount > 0 && <span className="rounded-full bg-foreground px-2.5 py-1 text-xs font-semibold text-background">{`-${discount}%`}</span>}
          {outOfStock && <span className="rounded-full bg-background px-2.5 py-1 text-xs font-semibold text-danger">Sold out</span>}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <p className="text-xs font-medium uppercase tracking-wider text-muted">{product.brand}</p>
        <h3 className="font-display text-[15px] font-semibold leading-snug text-pretty text-foreground">
          <Link to={`/products/${product.id}`} className="hover:text-accent">
            {product.name}
          </Link>
        </h3>
        <Rating value={product.rating} count={product.reviewCount} />
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <PriceTag price={product.price} originalPrice={product.originalPrice} />
          <Button
            size="icon"
            variant={justAdded ? 'accent' : 'primary'}
            onClick={handleAdd}
            disabled={outOfStock}
            aria-label={outOfStock ? `${product.name} is sold out` : `Add ${product.name} to cart`}
          >
            {justAdded ? <Check className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
          </Button>
        </div>
      </div>
    </article>
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-background" aria-hidden="true">
      <div className="aspect-square animate-pulse bg-surface" />
      <div className="flex flex-col gap-2.5 p-4">
        <div className="h-3 w-1/3 animate-pulse rounded bg-surface" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-surface" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-surface" />
        <div className="mt-3 h-6 w-1/3 animate-pulse rounded bg-surface" />
      </div>
    </div>
  )
}
