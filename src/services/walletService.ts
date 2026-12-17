import { INITIAL_BALANCE, INITIAL_TRANSACTIONS } from '@/data/transactions'
import { createId } from '@/lib/utils'
import type { PaymentMethod, Transaction, Wallet } from '@/types'
import { api, mockDelay, USE_MOCK } from './api'

const METHOD_LABELS: Record<PaymentMethod, string> = {
  card: 'Card',
  bank: 'Bank',
  mobile: 'Mobile money',
}

const METHOD_DESCRIPTIONS: Record<PaymentMethod, string> = {
  card: 'Top-up from Visa •••• 4242',
  bank: 'Bank transfer from Chase •••• 8810',
  mobile: 'Top-up via mobile money',
}

export const MAX_TOP_UP = 5000

let mockBalance = INITIAL_BALANCE
let mockTransactions: Transaction[] = [...INITIAL_TRANSACTIONS]

const roundCents = (value: number) => Math.round(value * 100) / 100

export const walletService = {
  async getWallet(): Promise<Wallet> {
    if (!USE_MOCK) return (await api.get<Wallet>('/wallet')).data
    await mockDelay(250)
    return { balance: mockBalance, transactions: [...mockTransactions] }
  },

  async addMoney(amount: number, method: PaymentMethod): Promise<Wallet> {
    if (!Number.isFinite(amount) || amount <= 0) throw new Error('Enter an amount greater than zero')
    if (amount > MAX_TOP_UP) throw new Error(`You can add up to $${MAX_TOP_UP.toLocaleString()} at a time`)
    if (!USE_MOCK) return (await api.post<Wallet>('/wallet/top-up', { amount, method })).data

    await mockDelay(700)
    mockBalance = roundCents(mockBalance + amount)
    mockTransactions = [
      { id: createId('txn'), type: 'credit', amount: roundCents(amount), description: METHOD_DESCRIPTIONS[method], method: METHOD_LABELS[method], date: new Date().toISOString() },
      ...mockTransactions,
    ]
    return { balance: mockBalance, transactions: [...mockTransactions] }
  },

  async pay(amount: number, description: string): Promise<Wallet> {
    if (!USE_MOCK) return (await api.post<Wallet>('/wallet/pay', { amount, description })).data

    await mockDelay(800)
    if (amount > mockBalance) throw new Error('Insufficient M-Wallet balance')
    mockBalance = roundCents(mockBalance - amount)
    mockTransactions = [
      { id: createId('txn'), type: 'debit', amount: roundCents(amount), description, method: 'M-Wallet', date: new Date().toISOString() },
      ...mockTransactions,
    ]
    return { balance: mockBalance, transactions: [...mockTransactions] }
  },
}
