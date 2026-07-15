import { render, screen } from '@testing-library/react'
import App from './App'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('App', () => {
  it('renders the product list', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          status: 200,
          headers: { get: () => '0' },
          json: async () => [],
        } as unknown as Response),
      ),
    )
    render(<App />)
    expect(
      screen.getByRole('heading', { name: /products/i }),
    ).toBeInTheDocument()
  })
})
