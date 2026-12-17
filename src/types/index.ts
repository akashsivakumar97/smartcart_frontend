export type Category = 'electronics' | 'fashion' | 'home' | 'beauty' | 'sports'

export interface Product {
  id: string
  name: string
  brand: string
  category: Category
  price: number
  originalPrice?: number
  rating: number
  reviewCount: number
  image: string
  description: string
  highlights: string[]
  specs: Record<string, string>
  stock: number
  tags: string[]
  featured?: boolean
  trending?: boolean
  createdAt: string
}

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest'

export interface ProductFilters {
  search?: string
  category?: Category
  minPrice?: number
  maxPrice?: number
  sort?: SortOption
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface OrderTotals {
  subtotal: number
  shipping: number
  tax: number
  total: number
}

export interface Order {
  id: string
  items: CartItem[]
  totals: OrderTotals
  createdAt: string
}

export type TransactionType = 'credit' | 'debit'

export type PaymentMethod = 'card' | 'bank' | 'mobile'

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  description: string
  method: string
  date: string
}

export interface Wallet {
  balance: number
  transactions: Transaction[]
}

export interface User {
  id: string
  name: string
  email: string
}

export interface AuthResponse {
  user: User
  token: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  products?: Product[]
}

export interface AssistantReply {
  content: string
  products: Product[]
}

export interface VisualSearchResult {
  detectedLabel: string
  detectedCategory: Category
  matches: { product: Product; similarity: number }[]
}
