import type { Order } from '../api'
import { priceValue } from '../cart'

interface OrderConfirmationProps {
  order: Order
  onContinueShopping: () => void
}

function OrderConfirmation({
  order,
  onContinueShopping,
}: OrderConfirmationProps) {
  return (
    <div>
      <h2>Order #{order.orderNumber} placed</h2>
      <ul>
        {order.items.map((item) => (
          <li key={item.productId}>
            {item.name} × {item.quantity} = $
            {priceValue(item.unitPrice) * item.quantity}
          </li>
        ))}
      </ul>
      <p>Total: ${order.total}</p>

      <h3>Deliver to</h3>
      <p>
        {order.address.name}
        <br />
        {order.address.email}
        <br />
        {order.address.phone}
        <br />
        {order.address.address}
      </p>

      <button type="button" onClick={onContinueShopping}>
        ‹ Continue shopping
      </button>
    </div>
  )
}

export default OrderConfirmation
