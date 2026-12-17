import { ArrowDownLeft, ArrowUpRight, Building2, CreditCard, Smartphone } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { PageContainer } from '@/components/layout/Layout'
import { Button } from '@/components/ui/Button'
import { useWallet } from '@/hooks/useWallet'
import { cn, formatDate, formatPrice, formatTime } from '@/lib/utils'
import { MAX_TOP_UP } from '@/services/walletService'
import type { PaymentMethod, TransactionType } from '@/types'

const QUICK_AMOUNTS = [25, 50, 100, 250]
const METHODS: { id: PaymentMethod; label: string; detail: string; icon: typeof CreditCard }[] = [
  { id: 'card', label: 'Card', detail: 'Visa •••• 4242', icon: CreditCard },
  { id: 'bank', label: 'Bank', detail: 'Chase •••• 8810', icon: Building2 },
  { id: 'mobile', label: 'Mobile money', detail: 'Instant', icon: Smartphone },
]

export function WalletPage() {
  const { wallet, isLoading, addMoney } = useWallet()
  const [filter, setFilter] = useState<'all' | TransactionType>('all')

  const stats = useMemo(() => {
    const month = new Date().getMonth()
    const thisMonth = wallet?.transactions.filter((t) => new Date(t.date).getMonth() === month) ?? []
    return {
      in: thisMonth.filter((t) => t.type === 'credit').reduce((s, t) => s + t.amount, 0),
      out: thisMonth.filter((t) => t.type === 'debit').reduce((s, t) => s + t.amount, 0),
    }
  }, [wallet])

  const transactions = wallet?.transactions.filter((t) => filter === 'all' || t.type === filter) ?? []

  return (
    <PageContainer className="flex flex-col gap-8 pt-8">
      <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">M-Wallet</h1>

      <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <section aria-label="Balance" className="flex flex-col justify-between gap-10 rounded-3xl bg-foreground p-6 text-background sm:p-8">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-background/65">Available balance</p>
            <span className="rounded-full bg-background/10 px-3 py-1 text-xs font-medium">USD</span>
          </div>
          <p className="font-display text-5xl font-extrabold tracking-tight tabular-nums sm:text-6xl" aria-live="polite">
            {isLoading || !wallet ? <span className="inline-block h-14 w-56 animate-pulse rounded-xl bg-background/10" /> : formatPrice(wallet.balance)}
          </p>
          <dl className="grid grid-cols-2 gap-4 border-t border-background/10 pt-5">
            <div>
              <dt className="flex items-center gap-1.5 text-xs text-background/60">
                <ArrowDownLeft className="size-3.5 text-accent-soft" aria-hidden="true" />
                Money in this month
              </dt>
              <dd className="mt-1 font-display text-lg font-semibold tabular-nums">{formatPrice(stats.in)}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-xs text-background/60">
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
                Spent this month
              </dt>
              <dd className="mt-1 font-display text-lg font-semibold tabular-nums">{formatPrice(stats.out)}</dd>
            </div>
          </dl>
        </section>

        <AddMoneyForm onSubmit={addMoney} />
      </div>

      <section aria-labelledby="history-title" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="history-title" className="font-display text-xl font-bold text-foreground">
            Transaction history
          </h2>
          <div className="flex rounded-full bg-surface p-1" role="group" aria-label="Filter transactions">
            {(['all', 'credit', 'debit'] as const).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={cn('rounded-full px-4 py-1.5 text-sm font-medium capitalize transition', filter === f ? 'bg-background text-foreground shadow-card' : 'text-muted hover:text-foreground')}
              >
                {f === 'all' ? 'All' : f === 'credit' ? 'Credits' : 'Debits'}
              </button>
            ))}
          </div>
        </div>

        <ul className="divide-y divide-border rounded-3xl border border-border">
          {transactions.length === 0 && <li className="px-5 py-10 text-center text-sm text-muted">{isLoading ? 'Loading…' : 'No transactions yet'}</li>}
          {transactions.map((t) => {
            const credit = t.type === 'credit'
            return (
              <li key={t.id} className="flex items-center gap-4 px-4 py-4 sm:px-5">
                <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-full', credit ? 'bg-accent-soft text-accent' : 'bg-surface text-foreground')}>
                  {credit ? <ArrowDownLeft className="size-[18px]" aria-hidden="true" /> : <ArrowUpRight className="size-[18px]" aria-hidden="true" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{t.description}</p>
                  <p className="text-xs text-muted">{`${formatDate(t.date)} · ${formatTime(t.date)} · ${t.method}`}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <p className={cn('font-display text-sm font-semibold tabular-nums sm:text-base', credit ? 'text-accent' : 'text-foreground')}>{`${credit ? '+' : '−'}${formatPrice(t.amount)}`}</p>
                  <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide', credit ? 'bg-accent-soft text-accent' : 'bg-danger-soft text-danger')}>{credit ? 'Credit' : 'Debit'}</span>
                </div>
              </li>
            )
          })}
        </ul>
      </section>
    </PageContainer>
  )
}

function AddMoneyForm({ onSubmit }: { onSubmit: (amount: number, method: PaymentMethod) => Promise<unknown> }) {
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState<PaymentMethod>('card')
  const [error, setError] = useState<string>()
  const [success, setSuccess] = useState<string>()
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setSuccess(undefined)
    const value = Number(amount)
    if (!amount || !Number.isFinite(value) || value <= 0) return setError('Enter an amount greater than zero')
    if (!/^\d+(\.\d{1,2})?$/.test(amount)) return setError('Use up to two decimal places')
    if (value > MAX_TOP_UP) return setError(`You can add up to ${formatPrice(MAX_TOP_UP)} at a time`)
    setError(undefined)
    setSubmitting(true)
    try {
      await onSubmit(value, method)
      setSuccess(`${formatPrice(value)} added to your wallet`)
      setAmount('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Top-up failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section aria-labelledby="add-money-title" className="flex flex-col gap-5 rounded-3xl border border-border p-6 sm:p-8">
      <h2 id="add-money-title" className="font-display text-xl font-bold text-foreground">
        Add money
      </h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <div className="flex flex-col gap-2">
          <label htmlFor="amount" className="text-sm font-medium text-foreground">
            Amount
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-display text-xl font-semibold text-muted">$</span>
            <input
              id="amount"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))}
              placeholder="0.00"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'amount-error' : undefined}
              className={cn('h-14 w-full rounded-2xl border border-border pl-9 pr-4 font-display text-2xl font-semibold text-foreground outline-none focus:border-accent focus:ring-4 focus:ring-accent/15', error && 'border-danger')}
            />
          </div>
          <div className="flex gap-2">
            {QUICK_AMOUNTS.map((q) => (
              <button key={q} type="button" onClick={() => setAmount(q.toString())} className="flex-1 rounded-full border border-border py-1.5 text-sm font-medium text-foreground transition hover:border-foreground/40">
                {`$${q}`}
              </button>
            ))}
          </div>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium text-foreground">Pay from</legend>
          <div className="grid grid-cols-3 gap-2">
            {METHODS.map(({ id, label, detail, icon: Icon }) => (
              <label key={id} className={cn('flex cursor-pointer flex-col gap-2 rounded-2xl border p-3 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent', method === id ? 'border-foreground bg-surface' : 'border-border hover:border-foreground/30')}>
                <input type="radio" name="method" value={id} checked={method === id} onChange={() => setMethod(id)} className="sr-only" />
                <Icon className="size-5 text-foreground" aria-hidden="true" />
                <span className="text-sm font-medium leading-tight text-foreground">{label}</span>
                <span className="text-xs text-muted">{detail}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {error && (
          <p id="amount-error" role="alert" className="text-sm font-medium text-danger">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="rounded-xl bg-accent-soft px-3 py-2 text-sm font-medium text-accent">
            {success}
          </p>
        )}
        <Button type="submit" size="lg" variant="accent" disabled={submitting}>
          {submitting ? 'Adding money…' : 'Add money'}
        </Button>
      </form>
    </section>
  )
}
