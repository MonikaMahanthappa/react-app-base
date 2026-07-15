import { useState } from 'react'
import { PRODUCTS } from './products'
import SearchBar from './components/SearchBar'
import ProductTable from './components/ProductTable'

export { PRODUCTS, type Product } from './products'

function ProductList() {
  const [query, setQuery] = useState('')
  const [hideOutOfStock, setHideOutOfStock] = useState(false)

  const visible = PRODUCTS.filter(
    (p) =>
      p.name.toLowerCase().includes(query.trim().toLowerCase()) &&
      (!hideOutOfStock || p.inStock),
  )

  return (
    <section>
      <h2>Products</h2>
      <SearchBar
        query={query}
        hideOutOfStock={hideOutOfStock}
        onQueryChange={setQuery}
        onHideOutOfStockChange={setHideOutOfStock}
      />
      <ProductTable products={visible} />
    </section>
  )
}

export default ProductList
