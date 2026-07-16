import { useState } from 'react'
import { type Address, type CartItem, cartTotal, priceValue } from '../cart'
import { ShortageError, type Shortage } from '../api'

interface OrderSummaryProps {
  items: CartItem[]
  address: Address
  onPlaceOrder: () => Promise<void>
  onBackToCart: () => void
}

function OrderSummary({
  items,
  address,
  onPlaceOrder,
  onBackToCart,
}: OrderSummaryProps) {
  const [placing, setPlacing] = useState(false)
  const [shortages, setShortages] = useState<Shortage[] | null>(null)
  const [failed, setFailed] = useState(false)

  const handlePlaceOrder = async () => {
    setPlacing(true)
    setShortages(null)
    setFailed(false)
    try {
      await onPlaceOrder()
    } catch (err) {
      if (err instanceof ShortageError) {
        setShortages(err.shortages)
      } else {
        setFailed(true)
      }
      setPlacing(false)
    }
  }

  return (
    <div>
      <h2>Order summary</h2>
      <ul>
        {items.map(({ product, quantity }) => (
          <li key={product.id}>
            {product.name} × {quantity} = $
            {priceValue(product.price) * quantity}
          </li>
        ))}
      </ul>
      <p>Total: ${cartTotal(items)}</p>

      <h3>Deliver to</h3>
      <p>
        {address.name}
        <br />
        {address.email}
        <br />
        {address.phone}
        <br />
        {address.address}
      </p>

      {shortages && (
        <div role="alert">
          <p>Not enough stock:</p>
          <ul>
            {shortages.map((s) => (
              <li key={s.productId}>
                Only {s.available} {s.name} available — you asked for{' '}
                {s.requested}
              </li>
            ))}
          </ul>
          <button type="button" onClick={onBackToCart}>
            ‹ Back to cart
          </button>
        </div>
      )}
      {failed && <p role="alert">Order could not be placed</p>}

      <button type="button" disabled={placing} onClick={handlePlaceOrder}>
        {placing ? 'Placing order…' : 'Place order'}
      </button>
    </div>
  )
}

export default OrderSummary
