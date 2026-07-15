import type { Product } from '../products'
import { type CartItem, cartTotal, priceValue } from '../cart'
import QuantityStepper from './QuantityStepper'

interface CartViewProps {
  items: CartItem[]
  onAdd: (product: Product) => void
  onRemove: (productId: number) => void
  onCheckout: () => void
  onContinueShopping: () => void
}

function CartView({
  items,
  onAdd,
  onRemove,
  onCheckout,
  onContinueShopping,
}: CartViewProps) {
  return (
    <div>
      <h2>Cart</h2>
      {items.length === 0 ? (
        <p>Your cart is empty</p>
      ) : (
        <>
          <ul>
            {items.map(({ product, quantity }) => (
              <li key={product.id}>
                {product.name} — {product.price}
                <QuantityStepper
                  name={product.name}
                  quantity={quantity}
                  max={product.quantity}
                  onIncrement={() => onAdd(product)}
                  onDecrement={() => onRemove(product.id)}
                />
                <span> = ${priceValue(product.price) * quantity}</span>
              </li>
            ))}
          </ul>
          <p>Total: ${cartTotal(items)}</p>
          <button type="button" onClick={onCheckout}>
            Checkout →
          </button>
        </>
      )}
      <p>
        <button type="button" onClick={onContinueShopping}>
          ‹ Continue shopping
        </button>
      </p>
    </div>
  )
}

export default CartView
