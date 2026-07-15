import { useState } from 'react'

export interface Product {
  name: string
  category: 'Fruits' | 'Vegetables'
  price: string
  inStock: boolean
}

export const PRODUCTS: Product[] = [
  { name: 'Apple', category: 'Fruits', price: '$1', inStock: true },
  { name: 'Dragonfruit', category: 'Fruits', price: '$4', inStock: true },
  { name: 'Passionfruit', category: 'Fruits', price: '$2', inStock: false },
  { name: 'Spinach', category: 'Vegetables', price: '$2', inStock: true },
  { name: 'Pumpkin', category: 'Vegetables', price: '$4', inStock: false },
  { name: 'Peas', category: 'Vegetables', price: '$1', inStock: true },
]

const CATEGORIES: Product['category'][] = ['Fruits', 'Vegetables']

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
      <input
        type="search"
        placeholder="Search products"
        aria-label="Search products"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <label>
        <input
          type="checkbox"
          checked={hideOutOfStock}
          onChange={(e) => setHideOutOfStock(e.target.checked)}
        />
        Hide out-of-stock products
      </label>

      {visible.length === 0 && <p>No products found</p>}

      {CATEGORIES.map((category) => {
        const products = visible.filter((p) => p.category === category)
        if (products.length === 0) return null
        return (
          <div key={category}>
            <h3>{category}</h3>
            <ul>
              {products.map((p) => (
                <li key={p.name} className={p.inStock ? '' : 'out-of-stock'}>
                  {p.name} — {p.price}
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </section>
  )
}

export default ProductList
