import { ProductCard, ProductCardSkeleton } from '@/components/product/ProductCard'
import type { Product } from '@/types'

export function ProductRail({ products, isLoading, label }: { products?: Product[]; isLoading?: boolean; label: string }) {
  return (
    <ul aria-label={label} aria-busy={isLoading && !products} className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
      {isLoading && !products
        ? Array.from({ length: 4 }, (_, i) => (
            <li key={i} className="w-64 shrink-0">
              <ProductCardSkeleton />
            </li>
          ))
        : products?.map((product, index) => (
            <li key={product.id} className="flex w-64 shrink-0 snap-start">
              <ProductCard product={product} badge={`#${index + 1} trending`} className="w-full" />
            </li>
          ))}
    </ul>
  )
}
