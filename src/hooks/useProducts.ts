import useSWR from 'swr'
import { productService } from '@/services/productService'
import type { Category, ProductFilters } from '@/types'

export function useProducts(filters: ProductFilters) {
  return useSWR(['products', JSON.stringify(filters)], () => productService.getProducts(filters), { keepPreviousData: true })
}

export function useProduct(id: string | undefined) {
  return useSWR(id ? ['product', id] : null, () => productService.getProduct(id!))
}

export function useFeaturedProducts() {
  return useSWR('products/featured', () => productService.getFeatured())
}

export function useTrendingProducts() {
  return useSWR('products/trending', () => productService.getTrending())
}

export function useSimilarProducts(id: string | undefined) {
  return useSWR(id ? ['products/similar', id] : null, () => productService.getSimilar(id!))
}

export function useRecommendations(categories: Category[], excludeIds: string[]) {
  return useSWR(['recommendations', categories.join(','), excludeIds.join(',')], () => productService.getRecommendations(categories, excludeIds), {
    keepPreviousData: true,
  })
}
