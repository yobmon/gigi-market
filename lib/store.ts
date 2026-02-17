import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Product } from '@/lib/api/fetchclient'

type CounterStore = {
  cartItems: Product[]
  addtoCart: (item: Product) => void
  count: number
  removeFromCart: (item: Product) => void
  clearCart: () => void
}

type FavoritesStore = {
  favoriteItems: Product[]
  addToFavorites: (item: Product) => void
  removeFromFavorites: (item: Product) => void
  toggleFavorite: (item: Product) => void
  isFavorite: (productId: number) => boolean
}

export const Cartstore = create<CounterStore>((set) => ({
  cartItems: [],
  addtoCart: (item: Product) =>
    set((state) => {
      // Check if item already exists in cart
      const exists = state.cartItems.some((cartItem) => cartItem.product_id === item.product_id);
      if (exists) {
        // Item already in cart, don't add duplicate
        return state;
      }
      // Add new item to cart
      return {
        cartItems: [...state.cartItems, item],
      };
    }),
  count: 0,
  removeFromCart: (item: Product) =>
    set((state) => ({
      cartItems: state.cartItems.filter((cartItem) => cartItem.product_id !== item.product_id),
    })),
  clearCart: () => set({ cartItems: [] }),
}))


export const Favoritesstore = create<FavoritesStore>()(
  persist(
    (set, get) => ({
      favoriteItems: [],
      addToFavorites: (item: Product) =>
        set((state) => {
          const exists = state.favoriteItems.some((fav) => fav.product_id === item.product_id);
          if (exists) return state;
          return {
            favoriteItems: [...state.favoriteItems, item],
          };
        }),
      removeFromFavorites: (item: Product) =>
        set((state) => ({
          favoriteItems: state.favoriteItems.filter((fav) => fav.product_id !== item.product_id),
        })),
      toggleFavorite: (item: Product) =>
        set((state) => {
          const exists = state.favoriteItems.some((fav) => fav.product_id === item.product_id);
          if (exists) {
            return {
              favoriteItems: state.favoriteItems.filter((fav) => fav.product_id !== item.product_id),
            };
          }
          return {
            favoriteItems: [...state.favoriteItems, item],
          };
        }),
      isFavorite: (productId: number) => {
        return get().favoriteItems.some((fav) => fav.product_id === productId);
      },
    }),
    {
      name: 'favorites-storage',
    }
  )
)

