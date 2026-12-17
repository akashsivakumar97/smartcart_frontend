import { useMemo } from 'react'
import { AssistantPromo } from '@/components/home/AssistantPromo'
import { HeroBanner } from '@/components/home/HeroBanner'
import { ProductRail } from '@/components/home/ProductRail'
import { PageContainer } from '@/components/layout/Layout'
import { ProductGrid } from '@/components/product/ProductGrid'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { useAuth } from '@/hooks/useAuth'
import { useCart } from '@/hooks/useCart'
import { useFeaturedProducts, useRecommendations, useTrendingProducts } from '@/hooks/useProducts'
import type { Category } from '@/types'

export function HomePage() {
  const { items } = useCart()
  const { user } = useAuth()
  const featured = useFeaturedProducts()
  const trending = useTrendingProducts()

  const cartCategories = useMemo(() => Array.from(new Set(items.map((i) => i.product.category))) as Category[], [items])
  const cartIds = useMemo(() => items.map((i) => i.product.id), [items])
  const recommendations = useRecommendations(cartCategories, cartIds)

  const greeting = user ? `Picked for you, ${user.name.split(' ')[0]}` : 'Picked for you'
  const reason = cartCategories.length > 0 ? 'Based on what’s in your cart right now.' : 'Top-rated favorites from shoppers with similar taste. Add items to your cart to personalize these.'

  return (
    <PageContainer className="flex flex-col gap-20 pt-6">
      <HeroBanner />

      <section aria-labelledby="featured" className="flex flex-col gap-8">
        <SectionHeader eyebrow="Featured" title="This season’s standouts" description="Hand-picked by our team and loved by thousands of shoppers." action={{ label: 'View all products', to: '/products' }} />
        <ProductGrid products={featured.data} isLoading={featured.isLoading} />
      </section>

      <section aria-label="Trending now" className="flex flex-col gap-8">
        <SectionHeader eyebrow="Trending" title="What everyone’s adding to cart" action={{ label: 'Shop best sellers', to: '/products?sort=rating' }} />
        <ProductRail products={trending.data} isLoading={trending.isLoading} label="Trending products" />
      </section>

      <AssistantPromo />

      <section aria-label="Recommended for you" className="flex flex-col gap-8">
        <SectionHeader eyebrow="Recommended" title={greeting} description={reason} />
        <ProductGrid products={recommendations.data} isLoading={recommendations.isLoading} />
      </section>
    </PageContainer>
  )
}
