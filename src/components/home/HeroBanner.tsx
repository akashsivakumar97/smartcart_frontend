import { RotateCcw, Sparkles, Truck, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'
import { buttonVariants } from '@/components/ui/Button'

const perks = [
  { icon: Truck, title: 'Free shipping', text: 'On every order over $100' },
  { icon: Wallet, title: 'One-tap checkout', text: 'Pay instantly with M-Wallet' },
  { icon: RotateCcw, title: '30-day returns', text: 'No questions asked' },
]

export function HeroBanner() {
  return (
    <section aria-labelledby="hero-title" className="flex flex-col gap-4">
      <div className="relative overflow-hidden rounded-3xl bg-surface">
        <img
          src="/images/hero.png"
          alt="Wireless headphones, a smartwatch, a ceramic mug and a leather tote arranged on light stone"
          className="absolute inset-0 size-full object-cover object-[70%_center]"
        />
        <div className="relative flex min-h-[460px] flex-col justify-end p-6 sm:min-h-[520px] sm:p-10 md:justify-center lg:p-14">
          <div className="flex max-w-lg animate-fade-up flex-col gap-5 rounded-2xl bg-background/85 p-6 backdrop-blur-sm md:bg-transparent md:p-0 md:backdrop-blur-none">
            <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-background px-3 py-1 text-xs font-semibold text-accent shadow-card">
              <Sparkles className="size-3.5" aria-hidden="true" />
              AI-curated winter edit
            </p>
            <h1 id="hero-title" className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-balance text-foreground sm:text-5xl lg:text-6xl">
              Shopping that understands you.
            </h1>
            <p className="max-w-md leading-relaxed text-pretty text-muted sm:text-lg">
              Personalized picks, search by photo, and an assistant that knows the catalog — so you find the right thing the first time.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/products" className={buttonVariants({ size: 'lg' })}>
                Shop the collection
              </Link>
              <Link to="/assistant" className={buttonVariants({ size: 'lg', variant: 'outline' })}>
                <Sparkles className="size-4 text-accent" aria-hidden="true" />
                Ask the assistant
              </Link>
            </div>
          </div>
        </div>
      </div>
      <ul className="grid gap-3 sm:grid-cols-3">
        {perks.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-center gap-3 rounded-2xl border border-border px-4 py-3.5">
            <span className="flex size-10 items-center justify-center rounded-full bg-accent-soft text-accent">
              <Icon className="size-[18px]" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">{title}</p>
              <p className="text-sm text-muted">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
