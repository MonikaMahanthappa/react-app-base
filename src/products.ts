export interface Product {
  id: number
  name: string
  category: 'Fruits' | 'Vegetables'
  price: string
  quantity: number
}

export const CATEGORIES: Product['category'][] = ['Fruits', 'Vegetables']
