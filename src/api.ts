import type { Address, CartItem } from './cart'

export interface Shortage {
  productId: number
  name: string
  requested: number
  available: number
}

export interface OrderItem {
  productId: number
  name: string
  unitPrice: string
  quantity: number
}

export interface Order {
  id: number | string
  orderNumber: number
  items: OrderItem[]
  address: Address
  total: number
  createdAt: string
}

export class ShortageError extends Error {
  shortages: Shortage[]

  constructor(shortages: Shortage[]) {
    super('Insufficient stock')
    this.name = 'ShortageError'
    this.shortages = shortages
  }
}

export async function placeOrder(
  items: CartItem[],
  address: Address,
): Promise<Order> {
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: items.map((i) => ({
        productId: i.product.id,
        quantity: i.quantity,
      })),
      address,
    }),
  })
  if (res.status === 409) {
    const body = (await res.json()) as { shortages?: Shortage[] }
    throw new ShortageError(body.shortages ?? [])
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json() as Promise<Order>
}
