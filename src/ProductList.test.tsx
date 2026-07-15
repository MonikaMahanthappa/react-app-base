import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ProductList, { PRODUCTS } from './ProductList'

describe('ProductList', () => {
  it('renders all products grouped by category', () => {
    render(<ProductList />)
    expect(
      screen.getByRole('heading', { name: /fruits/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /vegetables/i }),
    ).toBeInTheDocument()
    for (const product of PRODUCTS) {
      expect(
        screen.getByText(new RegExp(product.name, 'i')),
      ).toBeInTheDocument()
    }
  })

  it('filters products by search query', async () => {
    const user = userEvent.setup()
    render(<ProductList />)
    await user.type(screen.getByRole('searchbox', { name: /search/i }), 'app')
    expect(screen.getByText(/apple/i)).toBeInTheDocument()
    expect(screen.queryByText(/spinach/i)).not.toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: /vegetables/i }),
    ).not.toBeInTheDocument()
  })

  it('hides out-of-stock products when the checkbox is checked', async () => {
    const user = userEvent.setup()
    render(<ProductList />)
    await user.click(
      screen.getByRole('checkbox', { name: /hide out-of-stock/i }),
    )
    expect(screen.queryByText(/passionfruit/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/pumpkin/i)).not.toBeInTheDocument()
    expect(screen.getByText(/apple/i)).toBeInTheDocument()
  })

  it('marks out-of-stock products in red', () => {
    render(<ProductList />)
    expect(screen.getByText(/passionfruit/i)).toHaveClass('out-of-stock')
    expect(screen.getByText(/apple/i)).not.toHaveClass('out-of-stock')
  })

  it('shows a message when no products match', async () => {
    const user = userEvent.setup()
    render(<ProductList />)
    await user.type(screen.getByRole('searchbox', { name: /search/i }), 'zzz')
    expect(screen.getByText(/no products found/i)).toBeInTheDocument()
  })
})
