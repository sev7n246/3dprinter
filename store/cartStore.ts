/**
 * Zustand Store for Shopping Cart
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Cart, CartItem, PrintJob, PriceBreakdown } from '@/types/models';

interface CartStore {
  cart: Cart;
  addItem: (printJob: PrintJob, quantity: number, priceBreakdown: PriceBreakdown) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
  getTotalItems: () => number;
}

const initialCart: Cart = {
  items: [],
  totalItems: 0,
  totalPrice: 0,
};

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      cart: initialCart,

      addItem: (printJob, quantity, priceBreakdown) => {
        const newItem: CartItem = {
          id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          printJob,
          quantity,
          priceBreakdown,
        };

        set((state) => {
          const updatedItems = [...state.cart.items, newItem];
          return {
            cart: {
              items: updatedItems,
              totalItems: get().getTotalItems(),
              totalPrice: get().getTotalPrice(),
            },
          };
        });
      },

      removeItem: (itemId) => {
        set((state) => {
          const updatedItems = state.cart.items.filter(
            (item) => item.id !== itemId
          );
          return {
            cart: {
              items: updatedItems,
              totalItems: updatedItems.reduce((sum, item) => sum + item.quantity, 0),
              totalPrice: updatedItems.reduce(
                (sum, item) => sum + item.priceBreakdown.total * item.quantity,
                0
              ),
            },
          };
        });
      },

      updateQuantity: (itemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(itemId);
          return;
        }

        set((state) => {
          const updatedItems = state.cart.items.map((item) =>
            item.id === itemId ? { ...item, quantity } : item
          );
          return {
            cart: {
              items: updatedItems,
              totalItems: updatedItems.reduce((sum, item) => sum + item.quantity, 0),
              totalPrice: updatedItems.reduce(
                (sum, item) => sum + item.priceBreakdown.total * item.quantity,
                0
              ),
            },
          };
        });
      },

      clearCart: () => {
        set({ cart: initialCart });
      },

      getTotalPrice: () => {
        const { cart } = get();
        return cart.items.reduce(
          (sum, item) => sum + item.priceBreakdown.total * item.quantity,
          0
        );
      },

      getTotalItems: () => {
        const { cart } = get();
        return cart.items.reduce((sum, item) => sum + item.quantity, 0);
      },
    }),
    {
      name: '3d-printer-cart',
    }
  )
);
