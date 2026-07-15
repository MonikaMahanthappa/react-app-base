import { useState } from 'react'
import type { Product } from './products'
import {
  type Address,
  type CartItem,
  EMPTY_ADDRESS,
  addToCart,
  removeFromCart,
} from './cart'
import ProductList from './ProductList'
import Stepper, { type CheckoutStep } from './components/Stepper'
import CartView from './components/CartView'
import AddressForm from './components/AddressForm'
import OrderSummary from './components/OrderSummary'

type View = 'shop' | CheckoutStep

function App() {
  const [view, setView] = useState<View>('shop')
  const [cart, setCart] = useState<CartItem[]>([])
  const [address, setAddress] = useState<Address>(EMPTY_ADDRESS)

  const handleAdd = (product: Product) =>
    setCart((items) => addToCart(items, product))
  const handleRemove = (productId: number) =>
    setCart((items) => removeFromCart(items, productId))

  return (
    <main>
      {view === 'shop' ? (
        <ProductList
          cart={cart}
          onAdd={handleAdd}
          onRemove={handleRemove}
          onOpenCart={() => setView('cart')}
        />
      ) : (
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
          {view === 'summary' && <OrderSummary items={cart} address={address} />}
        </>
      )}
    </main>
  )
}

export default App
