import { Check, ChevronRight, PackageCheck, ShieldCheck, ShoppingBag, Truck } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageContainer } from '@/components/layout/Layout'
import { ImageGallery } from '@/components/product/ImageGallery'
import { ProductGrid } from '@/components/product/ProductGrid'
import { Button, buttonVariants } from '@/components/ui/Button'
import { PriceTag } from '@/components/ui/PriceTag'
import { QuantitySelector } from '@/components/ui/QuantitySelector'
import { Rating } from '@/components/ui/Rating'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { categoryLabel } from '@/data/products'
import { useCart } from '@/hooks/useCart'
import { useProduct, useSimilarProducts } from '@/hooks/useProducts'
import { cn, discountPercent, formatPrice } from '@/lib/utils'
import type { Product } from '@/types'

export function ProductDetailPage() {
  const { id } = useParams()
  const { data: product, isLoading } = useProduct(id)
  const similar = useSimilarProducts(id)

  if (isLoading) {
    return (
      <PageContainer className="grid gap-10 pt-8 lg:grid-cols-2" aria-busy="true">
        <div className="aspect-square animate-pulse rounded-3xl bg-surface" />
        <div className="flex flex-col gap-4">
          <div className="h-4 w-1/4 animate-pulse rounded bg-surface" />
          <div className="h-10 w-3/4 animate-pulse rounded bg-surface" />
          <div className="h-8 w-1/3 animate-pulse rounded bg-surface" />
        </div>
      </PageContainer>
    )
  }

  if (!product) {
    return (
      <PageContainer className="flex flex-col items-center gap-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold text-foreground">Product not found</h1>
        <p className="text-muted">It may have been removed or the link is incorrect.</p>
        <Link to="/products" className={buttonVariants()}>
          Browse products
        </Link>
      </PageContainer>
    )
  }

  return (
    <PageContainer className="flex flex-col gap-20 pt-6">
      <div className="flex flex-col gap-6">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
            <li>
              <Link to="/products" className="hover:text-foreground">
                Shop
              </Link>
            </li>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <li>
              <Link to={`/products?category=${product.category}`} className="hover:text-foreground">
                {categoryLabel(product.category)}
              </Link>
            </li>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <li aria-current="page" className="truncate text-foreground">
              {product.name}
            </li>
          </ol>
        </nav>
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <ImageGallery product={product} />
          <PurchasePanel product={product} key={product.id} />
        </div>
      </div>

      <section aria-labelledby="specs-title" className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="flex flex-col gap-4">
          <h2 id="specs-title" className="font-display text-2xl font-bold tracking-tight text-foreground">
            Specifications
          </h2>
          <dl className="divide-y divide-border rounded-2xl border border-border">
            {Object.entries(product.specs).map(([key, value]) => (
              <div key={key} className="grid grid-cols-[minmax(120px,40%)_1fr] gap-4 px-5 py-3.5 text-sm">
                <dt className="text-muted">{key}</dt>
                <dd className="font-medium text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex flex-col gap-4">
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">Why you&apos;ll love it</h2>
          <ul className="flex flex-col gap-3">
            {product.highlights.map((h) => (
              <li key={h} className="flex gap-3 leading-relaxed text-foreground">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                  <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                </span>
                {h}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-label="Similar products" className="flex flex-col gap-8">
        <SectionHeader eyebrow="You may also like" title="Similar products" action={{ label: `More in ${categoryLabel(product.category)}`, to: `/products?category=${product.category}` }} />
        <ProductGrid products={similar.data} isLoading={similar.isLoading} />
      </section>
    </PageContainer>
  )
}

function PurchasePanel({ product }: { product: Product }) {
  const { addItem, getQuantity } = useCart()
  const inCart = getQuantity(product.id)
  const available = Math.max(0, product.stock - inCart)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const discount = discountPercent(product.price, product.originalPrice)

  const stockState = product.stock === 0 ? { label: 'Out of stock', tone: 'text-danger bg-danger-soft' } : product.stock <= 5 ? { label: `Only ${product.stock} left`, tone: 'text-danger bg-danger-soft' } : { label: 'In stock', tone: 'text-accent bg-accent-soft' }

  const handleAdd = () => {
    addItem(product, quantity)
    setAdded(true)
    setQuantity(1)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <p className="text-sm font-semibold uppercase tracking-wider text-muted">{product.brand}</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-balance text-foreground sm:text-4xl">{product.name}</h1>
        <Rating value={product.rating} count={product.reviewCount} size="md" />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <PriceTag price={product.price} originalPrice={product.originalPrice} size="lg" />
        {discount > 0 && <span className="rounded-full bg-foreground px-2.5 py-1 text-xs font-semibold text-background">{`Save ${formatPrice(product.originalPrice! - product.price)}`}</span>}
      </div>

      <p className="leading-relaxed text-pretty text-muted">{product.description}</p>

      <p className={cn('inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-sm font-medium', stockState.tone)}>
        <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
        {stockState.label}
      </p>

      <div className="flex flex-col gap-3 border-y border-border py-6 sm:flex-row">
        <QuantitySelector value={quantity} max={Math.max(1, available)} onChange={setQuantity} label="Quantity" />
        <Button size="lg" className="flex-1" onClick={handleAdd} disabled={available === 0}>
          <ShoppingBag className="size-4" aria-hidden="true" />
          {product.stock === 0 ? 'Out of stock' : available === 0 ? 'All available units in cart' : `Add to cart · ${formatPrice(product.price * quantity)}`}
        </Button>
      </div>

      {added && (
        <div role="status" className="flex items-center justify-between gap-4 rounded-2xl bg-accent-soft px-4 py-3 text-sm">
          <span className="flex items-center gap-2 font-medium text-accent">
            <Check className="size-4" aria-hidden="true" />
            {`Added — ${inCart} in your cart`}
          </span>
          <Link to="/cart" className="font-semibold text-foreground underline underline-offset-4">
            View cart
          </Link>
        </div>
      )}

      <ul className="grid gap-3 text-sm sm:grid-cols-3">
        {[
          { icon: Truck, text: 'Free shipping over $100' },
          { icon: PackageCheck, text: 'Ships in 1–2 days' },
          { icon: ShieldCheck, text: '2-year warranty' },
        ].map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-2 text-muted">
            <Icon className="size-4 text-foreground" aria-hidden="true" />
            {text}
          </li>
        ))}
      </ul>
    </div>
  )
}
