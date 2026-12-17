import { ArrowUpRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { buttonVariants } from '@/components/ui/Button'
import { SUGGESTED_QUESTIONS } from '@/services/assistantService'

export function AssistantPromo() {
  return (
    <section aria-labelledby="assistant-promo-title" className="overflow-hidden rounded-3xl bg-foreground text-background">
      <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-2 lg:items-center lg:p-14">
        <div className="flex flex-col gap-5">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <Sparkles className="size-5" aria-hidden="true" />
          </span>
          <h2 id="assistant-promo-title" className="font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Not sure what to buy? Just ask.
          </h2>
          <p className="max-w-md leading-relaxed text-pretty text-background/70">
            Describe what you need, set a budget, or tell it who you&apos;re shopping for. The SmartCart assistant compares the whole catalog and comes back with picks you can add straight to your cart.
          </p>
          <Link to="/assistant" className={buttonVariants({ variant: 'inverse', size: 'lg', className: 'w-fit' })}>
            Start a conversation
          </Link>
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-background/50">Try asking</p>
          <ul className="flex flex-col gap-2">
            {SUGGESTED_QUESTIONS.map((question) => (
              <li key={question}>
                <Link
                  to={`/assistant?q=${encodeURIComponent(question)}`}
                  className="group flex items-center justify-between gap-4 rounded-2xl border border-background/10 bg-background/5 px-5 py-4 text-sm font-medium transition hover:border-background/25 hover:bg-background/10"
                >
                  <span>{`"${question}"`}</span>
                  <ArrowUpRight className="size-4 shrink-0 text-background/50 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-background" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
