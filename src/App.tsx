import { useState } from 'react'
import type { Product } from './products'
import {
  type Address,
  type CartItem,
  EMPTY_ADDRESS,
  addToCart,
  removeFromCart,
} from './cart'
import { type Order, placeOrder } from './api'
import ProductList from './ProductList'
import Stepper, { type CheckoutStep } from './components/Stepper'
import CartView from './components/CartView'
import AddressForm from './components/AddressForm'
import OrderSummary from './components/OrderSummary'
import OrderConfirmation from './components/OrderConfirmation'

type View = 'shop' | 'confirmation' | CheckoutStep

function App() {
  const [view, setView] = useState<View>('shop')
  const [cart, setCart] = useState<CartItem[]>([])
  const [address, setAddress] = useState<Address>(EMPTY_ADDRESS)
  const [order, setOrder] = useState<Order | null>(null)

  const handleAdd = (product: Product) =>
    setCart((items) => addToCart(items, product))
  const handleRemove = (productId: number) =>
    setCart((items) => removeFromCart(items, productId))

  const handlePlaceOrder = async () => {
    const placed = await placeOrder(cart, address)
    setOrder(placed)
    setCart([])
    setAddress(EMPTY_ADDRESS)
    setView('confirmation')
  }

  return (
    <main>
      {view === 'shop' && (
        <ProductList
          cart={cart}
          onAdd={handleAdd}
          onRemove={handleRemove}
          onOpenCart={() => setView('cart')}
        />
      )}
      {view === 'confirmation' && order && (
        <OrderConfirmation
          order={order}
          onContinueShopping={() => setView('shop')}
        />
      )}
      {view !== 'shop' && view !== 'confirmation' && (
        <>
          <Stepper current={view} onNavigate={setView} />
          {view === 'cart' && (
            <CartView
              items={cart}
              onAdd={handleAdd}
              onRemove={handleRemove}
              onCheckout={() => setView('address')}
              onContinueShopping={() => setView('shop')}
            />
          )}
          {view === 'address' && (
            <AddressForm
              address={address}
              onChange={setAddress}
              onContinue={() => setView('summary')}
            />
          )}
          {view === 'summary' && (
            <OrderSummary
              items={cart}
              address={address}
              onPlaceOrder={handlePlaceOrder}
              onBackToCart={() => setView('cart')}
            />
          )}
        </>
      )}
    </main>
  )
}

export default App
