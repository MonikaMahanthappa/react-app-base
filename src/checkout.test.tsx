import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { stubFetch } from './testUtils'

afterEach(() => {
  vi.unstubAllGlobals()
})

async function renderShop() {
  stubFetch()
  render(<App />)
  await screen.findByText(/apple/i)
}

function cartButton() {
  return screen.getByRole('button', { name: /^cart,/i })
}

async function fillAddress() {
  await userEvent.type(screen.getByLabelText('Name'), 'Monika M')
  await userEvent.type(screen.getByLabelText('Email'), 'monika@example.com')
  await userEvent.type(screen.getByLabelText('Phone number'), '555-0100')
  await userEvent.type(screen.getByLabelText('Address'), '12 Main St')
}

describe('checkout flow', () => {
  it('adds and removes items from product rows, updating the header count', async () => {
    await renderShop()
    expect(cartButton()).toHaveAccessibleName('Cart, 0 items')

    await userEvent.click(screen.getByRole('button', { name: /add apple/i }))
    await userEvent.click(screen.getByRole('button', { name: /add apple/i }))
    await userEvent.click(screen.getByRole('button', { name: /add carrot/i }))
    expect(cartButton()).toHaveAccessibleName('Cart, 3 items')

    await userEvent.click(
      screen.getByRole('button', { name: /remove apple/i }),
    )
    expect(cartButton()).toHaveAccessibleName('Cart, 2 items')
  })

  it('cannot add out-of-stock products', async () => {
    await renderShop()
    expect(
      screen.getByRole('button', { name: /add cherry/i }),
    ).toBeDisabled()
  })

  it('shows cart items with line and cart totals', async () => {
    await renderShop()
    await userEvent.click(screen.getByRole('button', { name: /add apple/i }))
    await userEvent.click(screen.getByRole('button', { name: /add apple/i }))
    await userEvent.click(screen.getByRole('button', { name: /add grape/i }))

    await userEvent.click(cartButton())
    expect(
      screen.getByRole('heading', { name: /^cart$/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/apple/i)).toHaveTextContent('= $2')
    expect(screen.getByText(/grape/i)).toHaveTextContent('= $3')
    expect(screen.getByText(/total: \$5/i)).toBeInTheDocument()
  })

  it('shows an empty-cart message', async () => {
    await renderShop()
    await userEvent.click(cartButton())
    expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument()
    // the cart icon only exists on the products page
    expect(
      screen.queryByRole('button', { name: /^cart,/i }),
    ).not.toBeInTheDocument()
  })

  it('gates the address step on all four required fields', async () => {
    await renderShop()
    await userEvent.click(screen.getByRole('button', { name: /add apple/i }))
    await userEvent.click(cartButton())
    await userEvent.click(screen.getByRole('button', { name: /checkout/i }))

    const continueButton = screen.getByRole('button', { name: /continue →/i })
    expect(continueButton).toBeDisabled()

    await userEvent.type(screen.getByLabelText('Name'), 'Monika M')
    await userEvent.type(screen.getByLabelText('Email'), 'monika@example.com')
    await userEvent.type(screen.getByLabelText('Phone number'), '555-0100')
    expect(continueButton).toBeDisabled()

    await userEvent.type(screen.getByLabelText('Address'), '12 Main St')
    expect(continueButton).toBeEnabled()
  })

  it('shows the order summary with items, total, address, and Place order', async () => {
    await renderShop()
    await userEvent.click(screen.getByRole('button', { name: /add apple/i }))
    await userEvent.click(screen.getByRole('button', { name: /add carrot/i }))
    await userEvent.click(cartButton())
    await userEvent.click(screen.getByRole('button', { name: /checkout/i }))
    await fillAddress()
    await userEvent.click(screen.getByRole('button', { name: /continue →/i }))

    expect(
      screen.getByRole('heading', { name: /order summary/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/apple × 1 = \$1/i)).toBeInTheDocument()
    expect(screen.getByText(/carrot × 1 = \$1/i)).toBeInTheDocument()
    expect(screen.getByText(/total: \$2/i)).toBeInTheDocument()
    expect(screen.getByText(/12 main st/i)).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /place order/i }),
    ).toBeInTheDocument()
  })

  it('navigates back via the stepper, keeping cart and address intact', async () => {
    await renderShop()
    await userEvent.click(screen.getByRole('button', { name: /add apple/i }))
    await userEvent.click(cartButton())
    await userEvent.click(screen.getByRole('button', { name: /checkout/i }))
    await fillAddress()
    await userEvent.click(screen.getByRole('button', { name: /continue →/i }))

    // jump back to the cart from the summary
    await userEvent.click(screen.getByRole('button', { name: /1\. cart/i }))
    expect(screen.getByText(/total: \$1/i)).toBeInTheDocument()

    // forward again: address values are preserved
    await userEvent.click(screen.getByRole('button', { name: /checkout/i }))
    expect(screen.getByLabelText('Name')).toHaveValue('Monika M')
    expect(screen.getByLabelText('Address')).toHaveValue('12 Main St')
  })
})
