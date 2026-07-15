import type { Product } from '../products'

interface ProductItemProps {
  product: Product
}

function ProductItem({ product }: ProductItemProps) {
  return (
    <li className={product.quantity === 0 ? 'out-of-stock' : ''}>
      {product.name} — {product.price}
    </li>
  )
}

export default ProductItem
