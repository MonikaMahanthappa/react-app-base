import { vi } from 'vitest'
import type { Product } from './products'

// Pre-sorted by name within each category (the app requests _sort=name).
// 6 fruits + 3 vegetables at _limit=4: fruits span 2 pages, vegetables 1.
export const FIXTURE: Product[] = [
  { id: 1, name: 'Apple', category: 'Fruits', price: '$1', quantity: 12 },
  { id: 2, name: 'Banana', category: 'Fruits', price: '$1', quantity: 30 },
  { id: 3, name: 'Cherry', category: 'Fruits', price: '$5', quantity: 0 },
  { id: 4, name: 'Grape', category: 'Fruits', price: '$3', quantity: 9 },
  { id: 5, name: 'Mango', category: 'Fruits', price: '$3', quantity: 8 },
  { id: 6, name: 'Peach', category: 'Fruits', price: '$2', quantity: 15 },
  { id: 7, name: 'Carrot', category: 'Vegetables', price: '$1', quantity: 18 },
  { id: 8, name: 'Pumpkin', category: 'Vegetables', price: '$4', quantity: 0 },
  { id: 9, name: 'Spinach', category: 'Vegetables', price: '$2', quantity: 20 },
]

function jsonResponse(items: Product[], total: number) {
  return {
    ok: true,
    status: 200,
    headers: {
      get: (name: string) =>
        name === 'X-Total-Count' ? String(total) : null,
    },
    json: async () => items,
  } as unknown as Response
}

export const STUB_ORDER_NUMBER = 123456

function errorResponse(status: number, body: unknown) {
  return {
    ok: false,
    status,
    headers: { get: () => null },
    json: async () => body,
  } as unknown as Response
}

// Mimics the API server: GET /products with category equality filter,
// name_like substring match, _page/_limit slicing, and X-Total-Count;
// POST /orders with stock check (409 + shortages) and inventory decrement.
// The stubbed inventory is exposed as `.state` so tests can tamper with it.
export function stubFetch(products: Product[] = FIXTURE) {
  const state = products.map((p) => ({ ...p }))

  const fetchMock = Object.assign(
    vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(String(input), 'http://localhost')

      if (init?.method === 'POST' && url.pathname.endsWith('/orders')) {
        const body = JSON.parse(String(init.body)) as {
          items: { productId: number; quantity: number }[]
          address: Record<string, string>
        }
        const shortages = body.items.flatMap((item) => {
          const product = state.find((p) => p.id === item.productId)
          const available = product?.quantity ?? 0
          return item.quantity > available
            ? [
                {
                  productId: item.productId,
                  name: product?.name ?? `Unknown product ${item.productId}`,
                  requested: item.quantity,
                  available,
                },
              ]
            : []
        })
        if (shortages.length > 0) {
          return Promise.resolve(errorResponse(409, { shortages }))
        }
        const orderItems = body.items.map((item) => {
          const product = state.find((p) => p.id === item.productId)!
          product.quantity -= item.quantity
          return {
            productId: product.id,
            name: product.name,
            unitPrice: product.price,
            quantity: item.quantity,
          }
        })
        const total = orderItems.reduce(
          (sum, i) =>
            sum + Number(i.unitPrice.replace(/[^0-9.]/g, '')) * i.quantity,
          0,
        )
        const order = {
          id: 1,
          orderNumber: STUB_ORDER_NUMBER,
          items: orderItems,
          address: body.address,
          total,
          createdAt: '2026-07-16T00:00:00.000Z',
        }
        return Promise.resolve({
          ok: true,
          status: 201,
          headers: { get: () => null },
          json: async () => order,
        } as unknown as Response)
      }

      const category = url.searchParams.get('category')
      const q = url.searchParams.get('name_like')?.toLowerCase() ?? ''
      const page = Number(url.searchParams.get('_page') ?? 1)
      const limit = Number(url.searchParams.get('_limit') ?? 10)
      const matched = state.filter(
        (p) =>
          (!category || p.category === category) &&
          p.name.toLowerCase().includes(q),
      )
      const items = matched.slice((page - 1) * limit, page * limit)
      return Promise.resolve(jsonResponse(items, matched.length))
    }),
    { state },
  )

  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

export function requestUrls(fetchMock: ReturnType<typeof stubFetch>) {
  return fetchMock.mock.calls.map((call) => String(call[0]))
}
