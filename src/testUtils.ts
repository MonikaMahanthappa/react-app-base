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

// Mimics json-server: category equality filter, name_like substring match,
// _page/_limit slicing, total match count in the X-Total-Count header.
export function stubFetch(products: Product[] = FIXTURE) {
  const fetchMock = vi.fn((input: RequestInfo | URL) => {
    const url = new URL(String(input), 'http://localhost')
    const category = url.searchParams.get('category')
    const q = url.searchParams.get('name_like')?.toLowerCase() ?? ''
    const page = Number(url.searchParams.get('_page') ?? 1)
    const limit = Number(url.searchParams.get('_limit') ?? 10)
    const matched = products.filter(
      (p) =>
        (!category || p.category === category) &&
        p.name.toLowerCase().includes(q),
    )
    const items = matched.slice((page - 1) * limit, page * limit)
    return Promise.resolve(jsonResponse(items, matched.length))
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

export function requestUrls(fetchMock: ReturnType<typeof stubFetch>) {
  return fetchMock.mock.calls.map((call) => String(call[0]))
}
