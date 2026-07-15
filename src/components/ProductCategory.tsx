import type { Product } from '../products'
import type { CartItem } from '../cart'
import ProductItem from './ProductItem'

interface ProductCategoryProps {
  category: Product['category']
  products: Product[]
  cart: CartItem[]
  onAdd: (product: Product) => void
  onRemove: (productId: number) => void
}

function ProductCategory({
  category,
  products,
  cart,
  onAdd,
  onRemove,
}: ProductCategoryProps) {
  return (
    <div>
      <h3>{category}</h3>
      <ul>
        {products.map((p) => (
          <ProductItem
            key={p.id}
            product={p}
            cart={cart}
            onAdd={onAdd}
            onRemove={onRemove}
          />
        ))}
      </ul>
    </div>
  )
}

export default ProductCategory
