import { useEffect, useState } from 'react'
import type { Product } from './products'
import SearchBar from './components/SearchBar'
import ProductTable from './components/ProductTable'
import Pagination from './components/Pagination'

const PAGE_SIZE = 6

function ProductList() {
  const [query, setQuery] = useState('')
  const [hideOutOfStock, setHideOutOfStock] = useState(false)
  const [page, setPage] = useState(1)
  const [products, setProducts] = useState<Product[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams({
      _page: String(page),
      _limit: String(PAGE_SIZE),
    })
    const trimmed = query.trim()
    if (trimmed) params.set('name_like', trimmed)

    setLoading(true)
    fetch(`/api/products?${params}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json().then((data: Product[]) => {
          setProducts(data)
          setTotal(Number(res.headers.get('X-Total-Count') ?? data.length))
          setError(false)
          setLoading(false)
        })
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setError(true)
        setLoading(false)
      })

    return () => controller.abort()
  }, [query, page])

  const totalPages = Math.ceil(total / PAGE_SIZE)
  const visible = hideOutOfStock
    ? products.filter((p) => p.quantity > 0)
    : products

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
