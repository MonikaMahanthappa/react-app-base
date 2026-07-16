import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { stubFetch } from './testUtils'

afterEach(() => {
  vi.unstubAllGlobals()
})

async function renderShop() {
  const fetchMock = stubFetch()
  render(<App />)
  await screen.findByText(/apple/i)
  return fetchMock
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

  it('places the order and shows the confirmation with the order number', async () => {
    const fetchMock = await renderShop()
    await userEvent.click(screen.getByRole('button', { name: /add apple/i }))
    await userEvent.click(screen.getByRole('button', { name: /add apple/i }))
    await userEvent.click(screen.getByRole('button', { name: /add carrot/i }))
    await userEvent.click(cartButton())
    await userEvent.click(screen.getByRole('button', { name: /checkout/i }))
    await fillAddress()
    await userEvent.click(screen.getByRole('button', { name: /continue →/i }))

    await userEvent.click(screen.getByRole('button', { name: /place order/i }))
    expect(
      await screen.findByRole('heading', { name: /order #123456 placed/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/apple × 2 = \$2/i)).toBeInTheDocument()
    expect(screen.getByText(/total: \$3/i)).toBeInTheDocument()
    expect(screen.getByText(/12 main st/i)).toBeInTheDocument()

    const postCall = fetchMock.mock.calls.find(
      (call) => call[1]?.method === 'POST',
    )
    expect(postCall).toBeDefined()
    expect(JSON.parse(String(postCall?.[1]?.body))).toEqual({
      items: [
        { productId: 1, quantity: 2 },
        { productId: 7, quantity: 1 },
      ],
      address: {
        name: 'Monika M',
        email: 'monika@example.com',
        phone: '555-0100',
        address: '12 Main St',
      },
    })

    // cart is cleared; products view refetches on return
    await userEvent.click(
      screen.getByRole('button', { name: /continue shopping/i }),
    )
    expect(await screen.findByText(/apple/i)).toBeInTheDocument()
    expect(cartButton()).toHaveAccessibleName('Cart, 0 items')
  })

  it('shows shortage details when stock ran out, with a way back to the cart', async () => {
    const fetchMock = await renderShop()
    await userEvent.click(screen.getByRole('button', { name: /add apple/i }))
    await userEvent.click(screen.getByRole('button', { name: /add apple/i }))
    await userEvent.click(cartButton())
    await userEvent.click(screen.getByRole('button', { name: /checkout/i }))
    await fillAddress()
    await userEvent.click(screen.getByRole('button', { name: /continue →/i }))

    // someone else bought the apples in the meantime
    fetchMock.state.find((p) => p.id === 1)!.quantity = 1

    await userEvent.click(screen.getByRole('button', { name: /place order/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /only 1 apple available — you asked for 2/i,
    )

    await userEvent.click(
      screen.getByRole('button', { name: /back to cart/i }),
    )
    expect(
      screen.getByRole('heading', { name: /^cart$/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/total: \$2/i)).toBeInTheDocument()
  })

  it('disables the button while the order is being placed', async () => {
    await renderShop()
    await userEvent.click(screen.getByRole('button', { name: /add apple/i }))
    await userEvent.click(cartButton())
    await userEvent.click(screen.getByRole('button', { name: /checkout/i }))
    await fillAddress()
    await userEvent.click(screen.getByRole('button', { name: /continue →/i }))

    // a POST that never resolves keeps the button in its placing state
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    await userEvent.click(screen.getByRole('button', { name: /place order/i }))
    expect(
      screen.getByRole('button', { name: /placing order…/i }),
    ).toBeDisabled()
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
