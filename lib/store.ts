import { create } from 'zustand'
import  type {Product } from '@/lib/api/fetchclient'
type CounterStore = {
  cartItems: Product[]
  addtoCart: (item: Product) => void
  count: number
  removeFromCart: (item: Product) => void
}
export  const Cartstore = create<CounterStore>((set) => ({
    cartItems: [],
    addtoCart: (item: Product) =>
      set((state) => ({
        cartItems: [...state.cartItems, item],
      })),
    count: 0,
    removeFromCart: (item: Product) =>

      set((state) => ({
        cartItems: state.cartItems.filter((cartItem) => cartItem.product_id !== item.product_id),
      }))
  }))

