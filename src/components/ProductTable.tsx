import { CATEGORIES, type Product } from '../products'
import ProductCategory from './ProductCategory'

interface ProductTableProps {
  products: Product[]
}

function ProductTable({ products }: ProductTableProps) {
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
          />
        )
      })}
    </>
  )
}

export default ProductTable
