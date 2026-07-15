import { useEffect, useState } from 'react'
import type { Product } from './products'

export const PAGE_SIZE = 4

interface ProductsResult {
  products: Product[]
  total: number
  loading: boolean
  error: boolean
}

export function useProducts(
  category: Product['category'],
  query: string,
  page: number,
): ProductsResult {
  const [products, setProducts] = useState<Product[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams({
      category,
      _sort: 'name',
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
  }, [category, query, page])

  return { products, total, loading, error }
}
