import type { Product } from '../products'
import { type CartItem, cartQuantity } from '../cart'
import QuantityStepper from './QuantityStepper'

interface ProductItemProps {
  product: Product
  cart: CartItem[]
  onAdd: (product: Product) => void
  onRemove: (productId: number) => void
}

function ProductItem({ product, cart, onAdd, onRemove }: ProductItemProps) {
  return (
    <li className={product.quantity === 0 ? 'out-of-stock' : ''}>
      {product.name} — {product.price}
      <QuantityStepper
        name={product.name}
        quantity={cartQuantity(cart, product.id)}
        max={product.quantity}
        onIncrement={() => onAdd(product)}
        onDecrement={() => onRemove(product.id)}
      />
    </li>
  )
}

export default ProductItem
