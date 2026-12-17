import { CircleCheck, ShoppingBag, Trash2, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSWRConfig } from 'swr'
import { PageContainer } from '@/components/layout/Layout'
import { Button, buttonVariants } from '@/components/ui/Button'
import { QuantitySelector } from '@/components/ui/QuantitySelector'
import { useCart } from '@/hooks/useCart'
import { useWallet, WALLET_KEY } from '@/hooks/useWallet'
import { calculateTotals, cn, FREE_SHIPPING_THRESHOLD, formatPrice } from '@/lib/utils'
import { orderService } from '@/services/orderService'
import type { Order } from '@/types'

export function CartPage() {
  const { items, subtotal, itemCount, updateQuantity, removeItem, clearCart } = useCart()
  const { wallet } = useWallet()
  const { mutate } = useSWRConfig()
  const [status, setStatus] = useState<'idle' | 'processing'>('idle')
  const [error, setError] = useState<string>()
  const [order, setOrder] = useState<Order>()
  const totals = calculateTotals(subtotal)
  const insufficient = wallet !== undefined && wallet.balance < totals.total
  const toFreeShipping = FREE_SHIPPING_THRESHOLD - subtotal

  const checkout = async () => {
    setStatus('processing')
    setError(undefined)
    try {
      const placed = await orderService.checkout(items)
      setOrder(placed)
      clearCart()
      await mutate(WALLET_KEY)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Checkout failed')
    } finally {
      setStatus('idle')
    }
  }

  if (order) {
    return (
      <PageContainer className="flex max-w-xl flex-col items-center gap-5 py-20 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-accent-soft text-accent">
          <CircleCheck className="size-8" aria-hidden="true" />
        </span>
        <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">Order confirmed</h1>
        <p className="leading-relaxed text-muted">{`Order #${order.id} was paid with M-Wallet. ${formatPrice(order.totals.total)} has been deducted from your balance.`}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/wallet" className={buttonVariants({ variant: 'outline' })}>
            View transaction
          </Link>
          <Link to="/products" className={buttonVariants()}>
            Continue shopping
          </Link>
        </div>
      </PageContainer>
    )
  }

  if (items.length === 0) {
    return (
      <PageContainer className="flex flex-col items-center gap-5 py-24 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-surface text-muted">
          <ShoppingBag className="size-7" aria-hidden="true" />
        </span>
        <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">Your cart is empty</h1>
        <p className="text-muted">Discover something you&apos;ll love, or let the assistant find it for you.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/assistant" className={buttonVariants({ variant: 'outline' })}>
            Ask the assistant
          </Link>
          <Link to="/products" className={buttonVariants()}>
            Start shopping
          </Link>
        </div>
      </PageContainer>
    )
  }

  return (
    <PageContainer className="flex flex-col gap-8 pt-8">
      <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Shopping cart <span className="text-muted">{`(${itemCount})`}</span>
      </h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <ul className="flex flex-col divide-y divide-border rounded-3xl border border-border">
          {items.map(({ product, quantity }) => (
            <li key={product.id} className="flex gap-4 p-4 sm:gap-5 sm:p-5">
              <Link to={`/products/${product.id}`} className="size-24 shrink-0 overflow-hidden rounded-2xl bg-surface sm:size-28">
                <img src={product.image} alt={product.name} className="size-full object-cover" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted">{product.brand}</p>
                    <Link to={`/products/${product.id}`} className="font-display font-semibold text-foreground hover:text-accent">
                      {product.name}
                    </Link>
                    <p className="text-sm text-muted">{`${formatPrice(product.price)} each`}</p>
                  </div>
                  <p className="font-display text-lg font-bold text-foreground">{formatPrice(product.price * quantity)}</p>
                </div>
                <div className="mt-auto flex items-center justify-between gap-3">
                  <QuantitySelector size="sm" value={quantity} max={product.stock} onChange={(q) => updateQuantity(product.id, q)} label={`Quantity for ${product.name}`} />
                  <button type="button" onClick={() => removeItem(product.id)} className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-muted transition hover:bg-danger-soft hover:text-danger">
                    <Trash2 className="size-4" aria-hidden="true" />
                    Remove
                    <span className="sr-only">{product.name}</span>
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside aria-labelledby="summary-title" className="flex h-fit flex-col gap-5 rounded-3xl bg-surface p-6 lg:sticky lg:top-36">
          <h2 id="summary-title" className="font-display text-xl font-bold text-foreground">
            Order summary
          </h2>
          {toFreeShipping > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-sm text-muted">
                Add <span className="font-semibold text-foreground">{formatPrice(toFreeShipping)}</span> more for free shipping
              </p>
              <div className="h-1.5 overflow-hidden rounded-full bg-border" aria-hidden="true">
                <div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%` }} />
              </div>
            </div>
          )}
          <dl className="flex flex-col gap-3 text-sm">
            <SummaryRow label="Subtotal" value={formatPrice(totals.subtotal)} />
            <SummaryRow label="Shipping" value={totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)} />
            <SummaryRow label="Estimated tax" value={formatPrice(totals.tax)} />
            <div className="flex items-center justify-between border-t border-border pt-3">
              <dt className="font-semibold text-foreground">Total</dt>
              <dd className="font-display text-2xl font-bold text-foreground">{formatPrice(totals.total)}</dd>
            </div>
          </dl>

          <div className="flex items-center justify-between rounded-2xl bg-background px-4 py-3 text-sm">
            <span className="flex items-center gap-2 font-medium text-foreground">
              <Wallet className="size-4 text-accent" aria-hidden="true" />
              M-Wallet balance
            </span>
            <span className={cn('font-semibold', insufficient ? 'text-danger' : 'text-foreground')}>{wallet ? formatPrice(wallet.balance) : '—'}</span>
          </div>

          {insufficient && (
            <p className="text-sm text-danger">
              Not enough balance.{' '}
              <Link to="/wallet" className="font-semibold underline underline-offset-4">
                Add money
              </Link>
            </p>
          )}
          {error && (
            <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 text-sm font-medium text-danger">
              {error}
            </p>
          )}

          <Button size="lg" onClick={checkout} disabled={status === 'processing' || insufficient || !wallet}>
            {status === 'processing' ? 'Processing payment…' : `Checkout · ${formatPrice(totals.total)}`}
          </Button>
          <p className="text-center text-xs text-muted">Paid securely with M-Wallet</p>
        </aside>
      </div>
    </PageContainer>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-muted">{label}</dt>
      <dd className="font-medium text-foreground">{value}</dd>
    </div>
  )
}
