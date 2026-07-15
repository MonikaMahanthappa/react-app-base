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

export const CATEGORIES: Product['category'][] = ['Fruits', 'Vegetables']
