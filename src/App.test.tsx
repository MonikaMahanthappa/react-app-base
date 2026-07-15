import { render, screen } from '@testing-library/react'
import App from './App'
import { stubFetch } from './testUtils'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('App', () => {
  it('renders the product list with the cart icon in the title row', async () => {
    stubFetch()
    render(<App />)
    expect(
      screen.getByRole('heading', { name: /products/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /cart, 0 items/i }),
    ).toBeInTheDocument()
    expect(await screen.findByText(/apple/i)).toBeInTheDocument()
  })
})
