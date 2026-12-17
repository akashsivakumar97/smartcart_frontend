import { PRODUCTS } from '@/data/products'
import type { Category, VisualSearchResult } from '@/types'
import { api, mockDelay, USE_MOCK } from './api'

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

const FILENAME_HINTS: { pattern: RegExp; category: Category; label: string }[] = [
  { pattern: /head|ear|audio|speaker/, category: 'electronics', label: 'Audio device' },
  { pattern: /watch|laptop|camera|phone|tech/, category: 'electronics', label: 'Electronics' },
  { pattern: /shoe|sneaker|jacket|coat|bag|sunglass|dress|shirt/, category: 'fashion', label: 'Apparel & accessories' },
  { pattern: /coffee|lamp|kitchen|mug|chair|decor/, category: 'home', label: 'Home goods' },
  { pattern: /skin|serum|cream|beauty/, category: 'beauty', label: 'Beauty product' },
  { pattern: /yoga|gym|fit|sport/, category: 'sports', label: 'Fitness gear' },
]

const FALLBACK_LABELS: Record<Category, string> = {
  electronics: 'Electronics',
  fashion: 'Apparel & accessories',
  home: 'Home goods',
  beauty: 'Beauty product',
  sports: 'Fitness gear',
}

export const visualSearchService = {
  async search(file: File): Promise<VisualSearchResult> {
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) throw new Error('Upload a JPG, PNG or WEBP image')
    if (file.size > MAX_IMAGE_BYTES) throw new Error('Image must be 10 MB or smaller')

    if (!USE_MOCK) {
      const form = new FormData()
      form.append('image', file)
      const { data } = await api.post<VisualSearchResult>('/search/visual', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      return data
    }

    await mockDelay(1600)
    const name = file.name.toLowerCase()
    const categories = Array.from(new Set(PRODUCTS.map((p) => p.category)))
    const hint = FILENAME_HINTS.find((h) => h.pattern.test(name))
    const detectedCategory = hint?.category ?? categories[file.size % categories.length]
    const detectedLabel = hint?.label ?? FALLBACK_LABELS[detectedCategory]

    const matches = PRODUCTS.map((product, index) => {
      const base = product.category === detectedCategory ? 86 : 58
      const jitter = ((file.size + index * 7919) % 120) / 10
      return { product, similarity: Math.min(98, Math.round(base + jitter)) }
    })
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 6)

    return { detectedCategory, detectedLabel, matches }
  },
}
