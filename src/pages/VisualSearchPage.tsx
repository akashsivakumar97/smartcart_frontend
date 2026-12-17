import { ImageUp, RefreshCw, ScanSearch } from 'lucide-react'
import { useEffect, useRef, useState, type DragEvent } from 'react'
import { PageContainer } from '@/components/layout/Layout'
import { ProductCard } from '@/components/product/ProductCard'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES, visualSearchService } from '@/services/visualSearchService'
import type { VisualSearchResult } from '@/types'

export function VisualSearchPage() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File>()
  const [preview, setPreview] = useState<string>()
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string>()
  const [result, setResult] = useState<VisualSearchResult>()
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const accept = async (candidate: File | undefined) => {
    if (!candidate) return
    setResult(undefined)
    if (!ACCEPTED_IMAGE_TYPES.includes(candidate.type)) return setError('Upload a JPG, PNG or WEBP image')
    if (candidate.size > MAX_IMAGE_BYTES) return setError('Image must be 10 MB or smaller')
    setError(undefined)
    setFile(candidate)
    setSearching(true)
    try {
      setResult(await visualSearchService.search(candidate))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Search failed')
    } finally {
      setSearching(false)
    }
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    void accept(e.dataTransfer.files[0])
  }

  const reset = () => {
    setFile(undefined)
    setPreview(undefined)
    setResult(undefined)
    setError(undefined)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <PageContainer className="flex flex-col gap-10 pt-8">
      <div className="flex max-w-2xl flex-col gap-2">
        <h1 className="font-display text-3xl font-bold tracking-tight text-balance text-foreground sm:text-4xl">Search with a photo</h1>
        <p className="leading-relaxed text-muted">Snap or upload a picture of something you like and we&apos;ll find visually similar products in our catalog.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[420px_1fr]">
        <div className="flex flex-col gap-3">
          <input ref={inputRef} id="visual-upload" type="file" accept={ACCEPTED_IMAGE_TYPES.join(',')} className="sr-only" onChange={(e) => accept(e.target.files?.[0])} />
          {preview ? (
            <div className="relative aspect-square overflow-hidden rounded-3xl bg-surface">
              <img src={preview} alt="Your uploaded image" className="size-full object-cover" />
              {searching && (
                <div className="absolute inset-0 bg-foreground/20">
                  <div className="absolute inset-x-0 h-0.5 animate-scan bg-accent shadow-[0_0_16px_4px] shadow-accent/60" />
                  <p className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-background px-3 py-1.5 text-sm font-medium text-foreground">
                    <ScanSearch className="size-4 text-accent" aria-hidden="true" />
                    Analyzing image…
                  </p>
                </div>
              )}
            </div>
          ) : (
            <label
              htmlFor="visual-upload"
              onDragOver={(e) => {
                e.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={cn(
                'flex aspect-square cursor-pointer flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed p-8 text-center transition has-[:focus-visible]:ring-2',
                dragging ? 'border-accent bg-accent-soft' : 'border-border bg-surface/50 hover:border-foreground/30',
              )}
            >
              <span className="flex size-14 items-center justify-center rounded-2xl bg-background text-accent shadow-card">
                <ImageUp className="size-6" aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-semibold text-foreground">{dragging ? 'Drop to search' : 'Drag & drop an image'}</span>
              <span className="text-sm text-muted">
                or <span className="font-semibold text-accent underline underline-offset-4">browse your files</span>
              </span>
              <span className="text-xs text-muted">JPG, PNG or WEBP · up to 10 MB</span>
            </label>
          )}
          {error && (
            <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 text-sm font-medium text-danger">
              {error}
            </p>
          )}
          {file && (
            <Button variant="outline" onClick={reset} disabled={searching}>
              <RefreshCw className="size-4" aria-hidden="true" />
              Try another image
            </Button>
          )}
        </div>

        <section aria-label="Similar products" aria-live="polite" className="flex flex-col gap-5">
          {result ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm text-muted">Detected:</p>
                <span className="rounded-full bg-accent-soft px-3 py-1 text-sm font-semibold text-accent">{result.detectedLabel}</span>
                <p className="text-sm text-muted">{`· ${result.matches.length} similar products`}</p>
              </div>
              <ul className="grid grid-cols-2 gap-4 xl:grid-cols-3">
                {result.matches.map(({ product, similarity }) => (
                  <li key={product.id} className="flex">
                    <ProductCard product={product} badge={`${Math.round(similarity * 100)}% match`} className="w-full" />
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="flex h-full min-h-64 flex-col items-center justify-center gap-3 rounded-3xl border border-border p-8 text-center">
              <ScanSearch className="size-8 text-muted" aria-hidden="true" />
              <p className="max-w-xs text-sm leading-relaxed text-muted">{searching ? 'Finding visually similar products…' : 'Your matches will appear here once you upload an image.'}</p>
            </div>
          )}
        </section>
      </div>
    </PageContainer>
  )
}
