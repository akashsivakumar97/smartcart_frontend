import { Camera, Search } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { cn } from '@/lib/utils'

export function SearchBar({ id, className }: { id: string; className?: string }) {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') ?? '')

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = query.trim()
    navigate(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : '/products')
  }

  return (
    <form role="search" onSubmit={handleSubmit} className={cn('relative flex w-full items-center', className)}>
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <Search className="pointer-events-none absolute left-4 size-4 text-muted" aria-hidden="true" />
      <input
        id={id}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search headphones, sneakers, espresso…"
        maxLength={100}
        className="h-11 w-full rounded-full border border-border bg-surface pl-11 pr-12 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-accent focus:bg-background focus:ring-4 focus:ring-accent/15"
      />
      <Link
        to="/visual-search"
        className="absolute right-1.5 flex size-8 items-center justify-center rounded-full text-muted transition hover:bg-background hover:text-accent"
        aria-label="Search by image"
        title="Search by image"
      >
        <Camera className="size-4" aria-hidden="true" />
      </Link>
    </form>
  )
}
