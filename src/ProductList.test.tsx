import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ProductList from './ProductList'
import type { Product } from './products'

// Pre-sorted by name within each category (the app requests _sort=name).
// 6 fruits + 3 vegetables at _limit=4: fruits span 2 pages, vegetables 1.
const FIXTURE: Product[] = [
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
function stubFetch(products: Product[] = FIXTURE) {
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

function requestUrls(fetchMock: ReturnType<typeof stubFetch>) {
  return fetchMock.mock.calls.map((call) => String(call[0]))
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('ProductList', () => {
  it('fetches each category separately and shows page 1 of both', async () => {
    const fetchMock = stubFetch()
    render(<ProductList />)

    expect(await screen.findByText(/apple/i)).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /fruits/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /vegetables/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/carrot/i)).toBeInTheDocument()
    // Mango is on fruits page 2 (page size 4)
    expect(screen.queryByText(/mango/i)).not.toBeInTheDocument()
    // one pager, sized by the largest category (6 fruits / 4 per page)
    expect(screen.getByText(/page 1 of 2/i)).toBeInTheDocument()

    const urls = requestUrls(fetchMock)
    expect(urls.some((u) => u.includes('category=Fruits'))).toBe(true)
    expect(urls.some((u) => u.includes('category=Vegetables'))).toBe(true)
  })

  it('pages both categories together; exhausted category drops out', async () => {
    stubFetch()
    render(<ProductList />)
    await screen.findByText(/apple/i)

    await userEvent.click(screen.getByRole('button', { name: /next/i }))
    expect(await screen.findByText(/mango/i)).toBeInTheDocument()
    expect(screen.getByText(/page 2 of 2/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /next/i })).toBeDisabled()
    // vegetables only had one page of results
    expect(
      screen.queryByRole('heading', { name: /vegetables/i }),
    ).not.toBeInTheDocument()
  })

  it('searches both categories via the API and resets to page 1', async () => {
    const fetchMock = stubFetch()
    render(<ProductList />)
    await screen.findByText(/apple/i)
    await userEvent.click(screen.getByRole('button', { name: /next/i }))
    await screen.findByText(/page 2 of 2/i)

    await userEvent.type(
      screen.getByRole('searchbox', { name: /search/i }),
      'car',
    )
    expect(await screen.findByText(/carrot/i)).toBeInTheDocument()
    expect(screen.queryByText(/apple/i)).not.toBeInTheDocument()
    // fruits have no matches, so the whole section is hidden
    expect(
      screen.queryByRole('heading', { name: /fruits/i }),
    ).not.toBeInTheDocument()

    const searchUrls = requestUrls(fetchMock).filter((u) =>
      u.includes('name_like=car'),
    )
    expect(searchUrls.length).toBe(2)
    for (const url of searchUrls) {
      expect(url).toContain('_page=1')
    }
  })

  it('marks quantity-zero products in red', async () => {
    stubFetch()
    render(<ProductList />)
    expect(await screen.findByText(/cherry/i)).toHaveClass('out-of-stock')
    expect(screen.getByText(/apple/i)).not.toHaveClass('out-of-stock')
  })

  it('hides quantity-zero products when the checkbox is checked', async () => {
    stubFetch()
    render(<ProductList />)
    await screen.findByText(/cherry/i)

    await userEvent.click(
      screen.getByRole('checkbox', { name: /hide out-of-stock/i }),
    )
    expect(screen.queryByText(/cherry/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/pumpkin/i)).not.toBeInTheDocument()
    expect(screen.getByText(/apple/i)).toBeInTheDocument()
    expect(screen.getByText(/carrot/i)).toBeInTheDocument()
  })

  it('shows an error message when a fetch fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new Error('network down'))),
    )
    render(<ProductList />)
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /failed to load products/i,
    )
  })
})
