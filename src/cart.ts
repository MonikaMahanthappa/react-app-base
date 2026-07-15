import type { Product } from './products'

export interface CartItem {
  product: Product
  quantity: number
}

export interface Address {
  name: string
  email: string
  phone: string
  address: string
}

export const EMPTY_ADDRESS: Address = {
  name: '',
  email: '',
  phone: '',
  address: '',
}

export function priceValue(price: string): number {
  return Number(price.replace(/[^0-9.]/g, ''))
}

export function addToCart(items: CartItem[], product: Product): CartItem[] {
  const existing = items.find((i) => i.product.id === product.id)
  if (!existing) {
    if (product.quantity === 0) return items
    return [...items, { product, quantity: 1 }]
  }
  if (existing.quantity >= product.quantity) return items
  return items.map((i) =>
    i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i,
  )
}

export function removeFromCart(
  items: CartItem[],
  productId: number,
): CartItem[] {
  return items
    .map((i) =>
      i.product.id === productId ? { ...i, quantity: i.quantity - 1 } : i,
    )
    .filter((i) => i.quantity > 0)
}

export function cartQuantity(items: CartItem[], productId: number): number {
  return items.find((i) => i.product.id === productId)?.quantity ?? 0
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.quantity, 0)
}

export function cartTotal(items: CartItem[]): number {
  return items.reduce(
    (sum, i) => sum + priceValue(i.product.price) * i.quantity,
    0,
  )
}
