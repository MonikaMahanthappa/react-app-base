import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ProductList from './ProductList'
import type { Product } from './products'

const FIXTURE: Product[] = [
  { id: 1, name: 'Apple', category: 'Fruits', price: '$1', quantity: 12 },
  { id: 2, name: 'Banana', category: 'Fruits', price: '$1', quantity: 30 },
  { id: 3, name: 'Passionfruit', category: 'Fruits', price: '$2', quantity: 0 },
  { id: 4, name: 'Mango', category: 'Fruits', price: '$3', quantity: 8 },
  { id: 5, name: 'Spinach', category: 'Vegetables', price: '$2', quantity: 20 },
  { id: 6, name: 'Pumpkin', category: 'Vegetables', price: '$4', quantity: 0 },
  { id: 7, name: 'Carrot', category: 'Vegetables', price: '$1', quantity: 18 },
  { id: 8, name: 'Potato', category: 'Vegetables', price: '$1', quantity: 40 },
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

// Mimics json-server: name_like substring match, _page/_limit slicing,
// total match count in the X-Total-Count header.
function stubFetch(products: Product[] = FIXTURE) {
  const fetchMock = vi.fn((input: RequestInfo | URL) => {
    const url = new URL(String(input), 'http://localhost')
    const q = url.searchParams.get('name_like')?.toLowerCase() ?? ''
    const page = Number(url.searchParams.get('_page') ?? 1)
    const limit = Number(url.searchParams.get('_limit') ?? 10)
    const matched = products.filter((p) => p.name.toLowerCase().includes(q))
    const items = matched.slice((page - 1) * limit, page * limit)
    return Promise.resolve(jsonResponse(items, matched.length))
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('ProductList', () => {
  it('loads the first page and groups products by category', async () => {
    stubFetch()
    render(<ProductList />)
    expect(await screen.findByText(/apple/i)).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /fruits/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /vegetables/i }),
    ).toBeInTheDocument()
    // Carrot is on page 2 (page size 6)
    expect(screen.queryByText(/carrot/i)).not.toBeInTheDocument()
  })

  it('searches via the API, case-insensitively', async () => {
    const fetchMock = stubFetch()
    render(<ProductList />)
    await screen.findByText(/apple/i)

    await userEvent.type(
      screen.getByRole('searchbox', { name: /search/i }),
      'car',
    )
    expect(await screen.findByText(/carrot/i)).toBeInTheDocument()
    expect(screen.queryByText(/apple/i)).not.toBeInTheDocument()
    const lastUrl = String(fetchMock.mock.lastCall?.[0])
    expect(lastUrl).toContain('name_like=car')
    expect(lastUrl).toContain('_page=1')
  })

  it('pages forward and back with Next/Previous', async () => {
    stubFetch()
    render(<ProductList />)
    await screen.findByText(/apple/i)
    expect(screen.getByText(/page 1 of 2/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled()

    await userEvent.click(screen.getByRole('button', { name: /next/i }))
    expect(await screen.findByText(/carrot/i)).toBeInTheDocument()
    expect(screen.getByText(/page 2 of 2/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /next/i })).toBeDisabled()
    expect(screen.queryByText(/apple/i)).not.toBeInTheDocument()
  })

  it('resets to page 1 when the search changes', async () => {
    stubFetch()
    render(<ProductList />)
    await screen.findByText(/apple/i)
    await userEvent.click(screen.getByRole('button', { name: /next/i }))
    await screen.findByText(/page 2 of 2/i)

    await userEvent.type(
      screen.getByRole('searchbox', { name: /search/i }),
      'a',
    )
    expect(await screen.findByText(/page 1 of 2/i)).toBeInTheDocument()
    expect(screen.getByText(/apple/i)).toBeInTheDocument()
  })

  it('marks quantity-zero products in red', async () => {
    stubFetch()
    render(<ProductList />)
    expect(await screen.findByText(/passionfruit/i)).toHaveClass(
      'out-of-stock',
    )
    expect(screen.getByText(/apple/i)).not.toHaveClass('out-of-stock')
  })

  it('hides quantity-zero products when the checkbox is checked', async () => {
    stubFetch()
    render(<ProductList />)
    await screen.findByText(/passionfruit/i)

    await userEvent.click(
      screen.getByRole('checkbox', { name: /hide out-of-stock/i }),
    )
    expect(screen.queryByText(/passionfruit/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/pumpkin/i)).not.toBeInTheDocument()
    expect(screen.getByText(/apple/i)).toBeInTheDocument()
  })

  it('shows an error message when the fetch fails', async () => {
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
