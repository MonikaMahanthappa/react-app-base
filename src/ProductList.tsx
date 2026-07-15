import { useState } from 'react'
import { PAGE_SIZE, useProducts } from './useProducts'
import SearchBar from './components/SearchBar'
import ProductTable from './components/ProductTable'
import Pagination from './components/Pagination'

function ProductList() {
  const [query, setQuery] = useState('')
  const [hideOutOfStock, setHideOutOfStock] = useState(false)
  const [page, setPage] = useState(1)

  const fruits = useProducts('Fruits', query, page)
  const vegetables = useProducts('Vegetables', query, page)

  const loading = fruits.loading || vegetables.loading
  const error = fruits.error || vegetables.error
  const totalPages = Math.max(
    Math.ceil(fruits.total / PAGE_SIZE),
    Math.ceil(vegetables.total / PAGE_SIZE),
  )

  const merged = [...fruits.products, ...vegetables.products]
  const visible = hideOutOfStock
    ? merged.filter((p) => p.quantity > 0)
    : merged

  return (
    <section>
      <h2>Products</h2>
      <SearchBar
        query={query}
        hideOutOfStock={hideOutOfStock}
        onQueryChange={(q) => {
          setQuery(q)
          setPage(1)
        }}
        onHideOutOfStockChange={setHideOutOfStock}
      />

      {loading && <p>Loading…</p>}
      {error && <p role="alert">Failed to load products</p>}
      {!loading && !error && (
        <>
          <ProductTable products={visible} />
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </section>
  )
}

export default ProductList
