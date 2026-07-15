import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ProductList from './ProductList'
import { requestUrls, stubFetch } from './testUtils'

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
