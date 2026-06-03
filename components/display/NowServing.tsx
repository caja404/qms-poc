'use client'

import type { Order } from '@/types'

interface NowServingProps {
  orders: Order[]
  highlighted?: number | null
}

export function NowServing({ orders, highlighted }: NowServingProps) {
  return (
    <div className="flex flex-col gap-4">
      {orders.length === 0 ? (
        <p className="text-gray-400 text-xl text-center py-10">No orders ready</p>
      ) : (
        orders.map((order) => (
          <div
            key={order.id}
            className={`rounded-2xl p-6 text-center transition-all duration-700 ${
              highlighted === order.id
                ? 'bg-yellow-400 scale-105 shadow-2xl'
                : 'bg-white/10 backdrop-blur-sm'
            }`}
          >
            <div className="text-6xl font-black text-white leading-none">
              #{order.queueNumber}
            </div>
            <div className="text-2xl font-bold text-white/80 mt-1">
              {order.assignedCounter ?? 'Counter 1'}
            </div>
            <div
              className={`mt-2 text-sm font-medium ${
                order.orderType === 'DINE_IN' ? 'text-purple-300' : 'text-orange-300'
              }`}
            >
              {order.orderType === 'DINE_IN' ? 'Dine In' : 'Takeout'}
            </div>
          </div>
        ))
      )}
    </div>
  )
}
