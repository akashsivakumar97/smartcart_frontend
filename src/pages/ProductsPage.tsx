import { SearchX, SlidersHorizontal, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageContainer } from '@/components/layout/Layout'
import { FilterPanel } from '@/components/product/FilterPanel'
import { ProductGrid } from '@/components/product/ProductGrid'
import { Button } from '@/components/ui/Button'
import { CATEGORIES, categoryLabel } from '@/data/products'
import { useProducts } from '@/hooks/useProducts'
import type { Category, ProductFilters, SortOption } from '@/types'

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'newest', label: 'Newest' },
]

const isCategory = (v: string | null): v is Category => CATEGORIES.some((c) => c.id === v)
const isSort = (v: string | null): v is SortOption => SORT_OPTIONS.some((s) => s.value === v)
const toNumber = (v: string | null) => {
  if (v === null || v === '') return undefined
  const n = Number(v)
  return Number.isFinite(n) && n >= 0 ? n : undefined
}

export function ProductsPage() {
  const [params, setParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)

  const filters = useMemo<ProductFilters>(() => {
    const category = params.get('category')
    const sort = params.get('sort')
    return {
      search: params.get('q')?.slice(0, 100) || undefined,
      category: isCategory(category) ? category : undefined,
      minPrice: toNumber(params.get('min')),
      maxPrice: toNumber(params.get('max')),
      sort: isSort(sort) ? sort : 'featured',
    }
  }, [params])

  const { data, isLoading } = useProducts(filters)

  const update = (changes: Record<string, string | undefined>) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value === undefined || value === '') next.delete(key)
      else next.set(key, value)
    }
    setParams(next, { replace: true })
  }

  const activeChips = [
    filters.search && { key: 'q', label: `“${filters.search}”` },
    filters.category && { key: 'category', label: categoryLabel(filters.category) },
    (filters.minPrice !== undefined || filters.maxPrice !== undefined) && {
      key: 'price',
      label: `$${filters.minPrice ?? 0} – ${filters.maxPrice !== undefined ? `$${filters.maxPrice}` : 'any'}`,
    },
  ].filter(Boolean) as { key: string; label: string }[]

  const title = filters.search ? `Results for “${filters.search}”` : filters.category ? categoryLabel(filters.category) : 'All products'

  return (
    <PageContainer className="flex flex-col gap-8 pt-8">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-3xl font-bold tracking-tight text-balance text-foreground sm:text-4xl">{title}</h1>
        <p className="text-muted" aria-live="polite">
          {data ? `${data.length} ${data.length === 1 ? 'product' : 'products'}` : 'Loading products…'}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className={filtersOpen ? 'block' : 'hidden lg:block'} aria-label="Filters">
          <FilterPanel filters={filters} onChange={update} />
        </aside>

        <div className="flex min-w-0 flex-col gap-5">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setFiltersOpen((o) => !o)} aria-expanded={filtersOpen}>
              <SlidersHorizontal className="size-4" aria-hidden="true" />
              {filtersOpen ? 'Hide filters' : 'Filters'}
            </Button>
            <ul className="flex flex-wrap gap-2">
              {activeChips.map((chip) => (
                <li key={chip.key}>
                  <button
                    type="button"
                    onClick={() => update(chip.key === 'price' ? { min: undefined, max: undefined } : { [chip.key]: undefined })}
                    className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5 text-sm font-medium text-accent hover:bg-accent/15"
                  >
                    {chip.label}
                    <X className="size-3.5" aria-hidden="true" />
                    <span className="sr-only">Remove filter</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="ml-auto flex items-center gap-2">
              <label htmlFor="sort" className="text-sm text-muted">
                Sort by
              </label>
              <select
                id="sort"
                value={filters.sort}
                onChange={(e) => update({ sort: e.target.value === 'featured' ? undefined : e.target.value })}
                className="h-9 rounded-full border border-border bg-background px-3 text-sm font-medium text-foreground outline-none focus:border-accent"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {data && data.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-border px-6 py-20 text-center">
              <SearchX className="size-10 text-muted" aria-hidden="true" />
              <div className="flex flex-col gap-1">
                <h2 className="font-display text-xl font-semibold text-foreground">No products match those filters</h2>
                <p className="text-muted">Try a broader search or clear your filters.</p>
              </div>
              <Button variant="outline" onClick={() => setParams({}, { replace: true })}>
                Clear all filters
              </Button>
            </div>
          ) : (
            <ProductGrid products={data} isLoading={isLoading} skeletonCount={6} columns={3} />
          )}
        </div>
      </div>
    </PageContainer>
  )
}
