import useSWR from 'swr'
import { walletService } from '@/services/walletService'
import type { PaymentMethod } from '@/types'

export const WALLET_KEY = 'wallet'

export function useWallet() {
  const { data, error, isLoading, mutate } = useSWR(WALLET_KEY, () => walletService.getWallet())

  const addMoney = async (amount: number, method: PaymentMethod) => {
    const wallet = await walletService.addMoney(amount, method)
    await mutate(wallet, { revalidate: false })
    return wallet
  }

  return { wallet: data, error, isLoading, addMoney, refresh: mutate }
}
