import type { Product } from '@/types'
import { cn } from '@/lib/utils'
import { ProductCard, ProductCardSkeleton } from './ProductCard'

interface ProductGridProps {
  products?: Product[]
  isLoading?: boolean
  skeletonCount?: number
  columns?: 3 | 4
}

export function ProductGrid({ products, isLoading, skeletonCount = 4, columns = 4 }: ProductGridProps) {
  const gridClass = cn('grid grid-cols-2 gap-3 sm:gap-5', columns === 4 ? 'md:grid-cols-3 lg:grid-cols-4' : 'md:grid-cols-2 xl:grid-cols-3')

  if (isLoading && !products) {
    return (
      <div className={gridClass} aria-busy="true" aria-label="Loading products">
        {Array.from({ length: skeletonCount }, (_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    )
  }

  return (
    <ul className={gridClass}>
      {products?.map((product) => (
        <li key={product.id} className="flex">
          <ProductCard product={product} className="w-full" />
        </li>
      ))}
    </ul>
  )
}
