import type { Transaction } from '@/types'

export const INITIAL_BALANCE = 1284.5

export const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: 'txn_1009', type: 'debit', amount: 249, description: 'Order #SC-48213 · Aurora ANC Headphones', method: 'M-Wallet', date: '2026-12-15T16:42:00Z' },
  { id: 'txn_1008', type: 'credit', amount: 500, description: 'Top-up from Visa •••• 4242', method: 'Card', date: '2026-12-14T09:10:00Z' },
  { id: 'txn_1007', type: 'credit', amount: 32.5, description: 'Refund · Order #SC-47990', method: 'Refund', date: '2026-12-11T13:25:00Z' },
  { id: 'txn_1006', type: 'debit', amount: 128, description: 'Order #SC-47871 · Skincare Set ×2', method: 'M-Wallet', date: '2026-12-08T19:03:00Z' },
  { id: 'txn_1005', type: 'credit', amount: 250, description: 'Top-up via mobile money', method: 'Mobile money', date: '2026-12-03T07:48:00Z' },
  { id: 'txn_1004', type: 'debit', amount: 69, description: 'Order #SC-47502 · Terra Cork Yoga Mat', method: 'M-Wallet', date: '2026-11-29T11:30:00Z' },
  { id: 'txn_1003', type: 'credit', amount: 15, description: 'Cashback reward · November', method: 'Reward', date: '2026-11-28T00:00:00Z' },
  { id: 'txn_1002', type: 'credit', amount: 1000, description: 'Bank transfer from Chase •••• 8810', method: 'Bank', date: '2026-11-20T15:12:00Z' },
]
