'use client'

import type { CartItem } from '@/types'

interface CartProps {
  cart: CartItem[]
  onIncrease: (id: number) => void
  onDecrease: (id: number) => void
  onRemove: (id: number) => void
}

export function Cart({ cart, onIncrease, onDecrease, onRemove }: CartProps) {
  if (cart.length === 0) {
    return (
      <div className="text-center text-gray-400 py-8">
        <div className="text-4xl mb-2">🛒</div>
        <p>Your cart is empty</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {cart.map((item) => (
        <div
          key={item.id}
          className="flex items-center gap-3 bg-white rounded-xl p-3 shadow-sm border border-gray-100"
        >
          <div className="flex-1">
            <div className="font-medium text-gray-800 text-sm">{item.name}</div>
            <div className="text-orange-600 text-sm font-bold">
              ₱{(item.price * item.qty).toFixed(2)}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onDecrease(item.id)}
              className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold flex items-center justify-center"
            >
              −
            </button>
            <span className="w-6 text-center font-bold text-gray-800">{item.qty}</span>
            <button
              onClick={() => onIncrease(item.id)}
              className="w-7 h-7 rounded-full bg-orange-100 hover:bg-orange-200 text-orange-700 font-bold flex items-center justify-center"
            >
              +
            </button>
            <button
              onClick={() => onRemove(item.id)}
              className="w-7 h-7 rounded-full bg-red-100 hover:bg-red-200 text-red-600 font-bold flex items-center justify-center ml-1"
            >
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
