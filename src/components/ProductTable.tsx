import { CATEGORIES, type Product } from '../products'
import type { CartItem } from '../cart'
import ProductCategory from './ProductCategory'

interface ProductTableProps {
  products: Product[]
  cart: CartItem[]
  onAdd: (product: Product) => void
  onRemove: (productId: number) => void
}

function ProductTable({ products, cart, onAdd, onRemove }: ProductTableProps) {
  return (
    <>
      {products.length === 0 && <p>No products found</p>}

      {CATEGORIES.map((category) => {
        const inCategory = products.filter((p) => p.category === category)
        if (inCategory.length === 0) return null
        return (
          <ProductCategory
            key={category}
            category={category}
            products={inCategory}
            cart={cart}
            onAdd={onAdd}
            onRemove={onRemove}
          />
        )
      })}
    </>
  )
}

export default ProductTable
