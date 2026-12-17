import { PRODUCTS } from '@/data/products'
import { calculateTotals } from '@/lib/utils'
import type { CartItem, Order } from '@/types'
import { api, USE_MOCK } from './api'
import { walletService } from './walletService'

export const orderService = {
  async checkout(items: CartItem[]): Promise<Order> {
    if (items.length === 0) throw new Error('Your cart is empty')

    if (!USE_MOCK) {
      const payload = items.map((i) => ({ productId: i.product.id, quantity: i.quantity }))
      return (await api.post<Order>('/orders', { items: payload, paymentMethod: 'M-WALLET' })).data
    }

    // Recompute from catalog prices so the mock mirrors what the backend must enforce.
    const subtotal = items.reduce((sum, item) => {
      const product = PRODUCTS.find((p) => p.id === item.product.id)
      if (!product) throw new Error(`${item.product.name} is no longer available`)
      if (item.quantity < 1 || item.quantity > product.stock) throw new Error(`Only ${product.stock} of ${product.name} in stock`)
      return sum + product.price * item.quantity
    }, 0)

    const totals = calculateTotals(subtotal)
    const orderId = `SC-${Math.floor(48300 + Math.random() * 900)}`
    const unitCount = items.reduce((n, i) => n + i.quantity, 0)
    await walletService.pay(totals.total, `Order #${orderId} · ${unitCount} item${unitCount === 1 ? '' : 's'}`)

    return { id: orderId, items, totals, createdAt: new Date().toISOString() }
  },
}
