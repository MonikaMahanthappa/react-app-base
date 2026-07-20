import { test, expect, type Page, type APIRequestContext } from '@playwright/test'

/**
 * End-to-end checkout tests — the TOP of the test pyramid.
 *
 * These run a real browser against the real json-server backend (server.js),
 * so they prove the whole stack works together: UI -> /api proxy -> Express
 * stock enforcement -> db mutation. That is why the suite is deliberately
 * small. Details already covered faster by the Vitest integration tests
 * (src/checkout.test.tsx) — stepper nav, field gating, empty cart, line-total
 * math — are intentionally NOT repeated here.
 */

// Reset the shared backend DB before each test so they are order-independent.
// The API exposes POST /__reset__ only when started with E2E=1 (see server.js).
test.beforeEach(async ({ request }) => {
  const res = await request.post('/api/__reset__')
  expect(res.status()).toBe(204)
})

// --- helpers -------------------------------------------------------------

function cartButton(page: Page) {
  return page.getByRole('button', { name: /^Cart,/ })
}

async function fillAddress(page: Page) {
  await page.getByLabel('Name', { exact: true }).fill('Monika M')
  await page.getByLabel('Email', { exact: true }).fill('monika@example.com')
  await page.getByLabel('Phone number', { exact: true }).fill('555-0100')
  await page.getByLabel('Address', { exact: true }).fill('12 Main St')
}

async function productQuantity(request: APIRequestContext, id: number) {
  const res = await request.get(`/api/products/${id}`)
  const product = (await res.json()) as { quantity: number }
  return product.quantity
}

// --- tests ---------------------------------------------------------------

test('places an order end-to-end and persists it to the backend', async ({
  page,
  request,
}) => {
  const appleStockBefore = await productQuantity(request, 1) // Apple
  const ordersBefore = await request.get('/api/orders')
  const orderCountBefore = ((await ordersBefore.json()) as unknown[]).length

  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible()

  // add 2 Apple + 1 Carrot
  await page.getByRole('button', { name: 'Add Apple' }).click()
  await page.getByRole('button', { name: 'Add Apple' }).click()
  await page.getByRole('button', { name: 'Add Carrot' }).click()
  await expect(cartButton(page)).toHaveAccessibleName('Cart, 3 items')

  // cart -> checkout -> address -> summary
  await cartButton(page).click()
  await expect(page.getByRole('heading', { name: 'Cart' })).toBeVisible()
  await page.getByRole('button', { name: 'Checkout →' }).click()

  await fillAddress(page)
  await page.getByRole('button', { name: 'Continue →' }).click()

  await expect(
    page.getByRole('heading', { name: 'Order summary' }),
  ).toBeVisible()
  await expect(page.getByText('Apple × 2 = $2')).toBeVisible()
  await expect(page.getByText('Carrot × 1 = $1')).toBeVisible()
  await expect(page.getByText('Total: $3')).toBeVisible()

  // place the order — the confirmation carries a REAL, server-generated number
  await page.getByRole('button', { name: 'Place order' }).click()
  await expect(
    page.getByRole('heading', { name: /^Order #\d{6} placed$/ }),
  ).toBeVisible()

  // backend assertions: the order was persisted and stock was decremented
  const ordersAfter = await request.get('/api/orders')
  const orders = (await ordersAfter.json()) as Array<{
    items: Array<{ productId: number; quantity: number }>
  }>
  expect(orders).toHaveLength(orderCountBefore + 1)
  const placed = orders[orders.length - 1]
  expect(placed.items).toEqual([
    { productId: 1, name: 'Apple', unitPrice: '$1', quantity: 2 },
    { productId: 14, name: 'Carrot', unitPrice: '$1', quantity: 1 },
  ])
  expect(await productQuantity(request, 1)).toBe(appleStockBefore - 2)

  // cart is cleared on return to the shop
  await page.getByRole('button', { name: '‹ Continue shopping' }).click()
  await expect(cartButton(page)).toHaveAccessibleName('Cart, 0 items')
})

test('enforces stock on the server and shows a shortage when stock runs out', async ({
  page,
  request,
}) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible()

  await page.getByRole('button', { name: 'Add Apple' }).click()
  await page.getByRole('button', { name: 'Add Apple' }).click()

  await cartButton(page).click()
  await page.getByRole('button', { name: 'Checkout →' }).click()
  await fillAddress(page)
  await page.getByRole('button', { name: 'Continue →' }).click()
  await expect(
    page.getByRole('heading', { name: 'Order summary' }),
  ).toBeVisible()

  // a concurrent buyer drains the stock via the real API, below our cart qty
  const drain = await request.patch('/api/products/1', {
    data: { quantity: 1 },
  })
  expect(drain.ok()).toBeTruthy()

  // the server rejects the order (409) and the UI surfaces the shortage
  await page.getByRole('button', { name: 'Place order' }).click()
  const alert = page.getByRole('alert')
  await expect(alert).toContainText(
    'Only 1 Apple available — you asked for 2',
  )

  // the cart is preserved and we can go back to fix it
  await page.getByRole('button', { name: '‹ Back to cart' }).click()
  await expect(page.getByRole('heading', { name: 'Cart' })).toBeVisible()
  await expect(page.getByText('Total: $2')).toBeVisible()

  // and no order was created
  const orders = await request.get('/api/orders')
  expect((await orders.json()) as unknown[]).toHaveLength(0)
})

test('cannot add an out-of-stock product to the cart', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible()

  // Passionfruit is seeded at quantity 0; search brings it onto the page
  await page.getByRole('searchbox', { name: 'Search products' }).fill(
    'Passionfruit',
  )
  await expect(page.getByText('Passionfruit', { exact: false })).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Add Passionfruit' }),
  ).toBeDisabled()
})
