import { type Address, type CartItem, cartTotal, priceValue } from '../cart'

interface OrderSummaryProps {
  items: CartItem[]
  address: Address
}

function OrderSummary({ items, address }: OrderSummaryProps) {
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

      {/* Wiring this to the orders API is the next step */}
      <button type="button">Place order</button>
    </div>
  )
}

export default OrderSummary
