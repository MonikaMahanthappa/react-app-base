import type { Product } from '../products'
import ProductItem from './ProductItem'

interface ProductCategoryProps {
  category: Product['category']
  products: Product[]
}

function ProductCategory({ category, products }: ProductCategoryProps) {
  return (
    <div>
      <h3>{category}</h3>
      <ul>
        {products.map((p) => (
          <ProductItem key={p.name} product={p} />
        ))}
      </ul>
    </div>
  )
}

export default ProductCategory
