import { PRODUCTS } from '@/data/products'
import type { Category, Product, ProductFilters } from '@/types'
import { api, mockDelay, USE_MOCK } from './api'

function applyFilters(list: Product[], filters: ProductFilters) {
  const search = filters.search?.trim().toLowerCase()
  let result = list.filter((product) => {
    if (filters.category && product.category !== filters.category) return false
    if (filters.minPrice !== undefined && product.price < filters.minPrice) return false
    if (filters.maxPrice !== undefined && product.price > filters.maxPrice) return false
    if (search) {
      const haystack = [product.name, product.brand, product.category, ...product.tags].join(' ').toLowerCase()
      return search.split(/\s+/).every((term) => haystack.includes(term))
    }
    return true
  })

  result = [...result]
  switch (filters.sort) {
    case 'price-asc':
      result.sort((a, b) => a.price - b.price)
      break
    case 'price-desc':
      result.sort((a, b) => b.price - a.price)
      break
    case 'rating':
      result.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
      break
    case 'newest':
      result.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      break
    default:
      result.sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || b.rating - a.rating)
  }
  return result
}

export const productService = {
  async getProducts(filters: ProductFilters = {}): Promise<Product[]> {
    if (!USE_MOCK) {
      const { data } = await api.get<Product[]>('/products', { params: filters })
      return data
    }
    await mockDelay()
    return applyFilters(PRODUCTS, filters)
  },

  async getProduct(id: string): Promise<Product | null> {
    if (!USE_MOCK) {
      const { data } = await api.get<Product>(`/products/${id}`)
      return data
    }
    await mockDelay(250)
    return PRODUCTS.find((p) => p.id === id) ?? null
  },

  async getFeatured(): Promise<Product[]> {
    if (!USE_MOCK) return (await api.get<Product[]>('/products/featured')).data
    await mockDelay(200)
    return PRODUCTS.filter((p) => p.featured)
  },

  async getTrending(): Promise<Product[]> {
    if (!USE_MOCK) return (await api.get<Product[]>('/products/trending')).data
    await mockDelay(200)
    return PRODUCTS.filter((p) => p.trending).sort((a, b) => b.reviewCount - a.reviewCount)
  },

  async getSimilar(id: string, limit = 4): Promise<Product[]> {
    if (!USE_MOCK) return (await api.get<Product[]>(`/products/${id}/similar`, { params: { limit } })).data
    await mockDelay(250)
    const source = PRODUCTS.find((p) => p.id === id)
    if (!source) return []
    return PRODUCTS.filter((p) => p.id !== id)
      .map((p) => ({
        product: p,
        score: (p.category === source.category ? 5 : 0) + p.tags.filter((t) => source.tags.includes(t)).length,
      }))
      .sort((a, b) => b.score - a.score || b.product.rating - a.product.rating)
      .slice(0, limit)
      .map((s) => s.product)
  },

  async getRecommendations(preferredCategories: Category[], excludeIds: string[], limit = 4): Promise<Product[]> {
    if (!USE_MOCK) {
      const { data } = await api.get<Product[]>('/recommendations', {
        params: { categories: preferredCategories.join(','), exclude: excludeIds.join(','), limit },
      })
      return data
    }
    await mockDelay(300)
    return PRODUCTS.filter((p) => !excludeIds.includes(p.id) && p.stock > 0)
      .map((p) => ({ product: p, score: (preferredCategories.includes(p.category) ? 3 : 0) + p.rating }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((s) => s.product)
  },
}
