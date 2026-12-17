import { createContext, useCallback, useMemo, useReducer, type ReactNode } from 'react'
import type { CartItem, Product } from '@/types'

type CartAction =
  | { type: 'add'; product: Product; quantity: number }
  | { type: 'remove'; productId: string }
  | { type: 'update'; productId: string; quantity: number }
  | { type: 'clear' }

const clampQuantity = (quantity: number, product: Product) => Math.max(1, Math.min(Math.floor(quantity), product.stock))

function cartReducer(state: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case 'add': {
      if (action.product.stock === 0) return state
      const existing = state.find((i) => i.product.id === action.product.id)
      if (existing) {
        return state.map((i) =>
          i.product.id === action.product.id ? { ...i, quantity: clampQuantity(i.quantity + action.quantity, i.product) } : i,
        )
      }
      return [...state, { product: action.product, quantity: clampQuantity(action.quantity, action.product) }]
    }
    case 'remove':
      return state.filter((i) => i.product.id !== action.productId)
    case 'update':
      return state.map((i) => (i.product.id === action.productId ? { ...i, quantity: clampQuantity(action.quantity, i.product) } : i))
    case 'clear':
      return []
  }
}

export interface CartContextValue {
  items: CartItem[]
  itemCount: number
  subtotal: number
  addItem: (product: Product, quantity?: number) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  getQuantity: (productId: string) => number
}

export const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, dispatch] = useReducer(cartReducer, [])

  const addItem = useCallback((product: Product, quantity = 1) => dispatch({ type: 'add', product, quantity }), [])
  const removeItem = useCallback((productId: string) => dispatch({ type: 'remove', productId }), [])
  const updateQuantity = useCallback((productId: string, quantity: number) => dispatch({ type: 'update', productId, quantity }), [])
  const clearCart = useCallback(() => dispatch({ type: 'clear' }), [])

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      itemCount: items.reduce((n, i) => n + i.quantity, 0),
      subtotal: Math.round(items.reduce((sum, i) => sum + i.product.price * i.quantity, 0) * 100) / 100,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      getQuantity: (productId) => items.find((i) => i.product.id === productId)?.quantity ?? 0,
    }),
    [items, addItem, removeItem, updateQuantity, clearCart],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
