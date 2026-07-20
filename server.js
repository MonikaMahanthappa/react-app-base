import { readFileSync } from 'node:fs'
import jsonServer from 'json-server'

const isE2E = process.env.E2E === '1'
const readSeed = () => JSON.parse(readFileSync('db.seed.json', 'utf-8'))

// In E2E mode the router runs entirely in-memory from db.seed.json: the dev
// db.json is never touched, and — crucially — json-server registers its REST
// routes from the source's keys at creation time, so seeding up front is what
// makes /products exist at all.
const server = jsonServer.create()
const router = jsonServer.router(isE2E ? readSeed() : 'db.json')
router.db.defaults({ products: [], orders: [] }).write()

server.use(jsonServer.defaults())
server.use(jsonServer.bodyParser)

function priceValue(price) {
  return Number(String(price).replace(/[^0-9.]/g, ''))
}

server.post('/orders', (req, res) => {
  const { items, address } = req.body ?? {}

  const validItems =
    Array.isArray(items) &&
    items.length > 0 &&
    items.every(
      (i) =>
        i &&
        Number.isInteger(i.productId) &&
        Number.isInteger(i.quantity) &&
        i.quantity > 0,
    )
  const validAddress =
    address &&
    ['name', 'email', 'phone', 'address'].every(
      (field) =>
        typeof address[field] === 'string' && address[field].trim() !== '',
    )
  if (!validItems || !validAddress) {
    return res.status(400).json({ error: 'Invalid order payload' })
  }

  const db = router.db

  // all-or-nothing: collect every shortage before touching any stock
  const shortages = []
  const products = items.map((item) => {
    const product = db.get('products').find({ id: item.productId }).value()
    const available = product ? product.quantity : 0
    if (item.quantity > available) {
      shortages.push({
        productId: item.productId,
        name: product ? product.name : `Unknown product ${item.productId}`,
        requested: item.quantity,
        available,
      })
    }
    return product
  })
  if (shortages.length > 0) {
    return res.status(409).json({ shortages })
  }

  items.forEach((item) => {
    db.get('products')
      .find({ id: item.productId })
      .update('quantity', (q) => q - item.quantity)
      .write()
  })

  const orders = db.get('orders')
  let orderNumber
  do {
    orderNumber = 100000 + Math.floor(Math.random() * 900000)
  } while (orders.find({ orderNumber }).value())

  const orderItems = items.map((item, i) => ({
    productId: item.productId,
    name: products[i].name,
    unitPrice: products[i].price,
    quantity: item.quantity,
  }))
  const total = orderItems.reduce(
    (sum, i) => sum + priceValue(i.unitPrice) * i.quantity,
    0,
  )

  const order = orders
    .insert({
      orderNumber,
      items: orderItems,
      address,
      total,
      createdAt: new Date().toISOString(),
    })
    .write()

  res.status(201).json(order)
})

// Test-only reset seam, gated behind E2E=1 so it can never be reached in
// dev/production. Reloads known stock between tests without a restart.
if (isE2E) {
  server.post('/__reset__', (_req, res) => {
    router.db.setState(readSeed()).write()
    res.status(204).end()
  })
}

server.use(router)

const port = 3001
server.listen(port, () => {
  console.log(`API server listening on http://localhost:${port}`)
})
