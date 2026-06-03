'use client'

import { useState, useEffect, useCallback } from 'react'
import { AppHeader } from '@/components/shared/AppHeader'
import { OrderCard } from '@/components/kitchen/OrderCard'
import { useSocket } from '@/hooks/useSocket'
import type { Order, OrderStatus, SocketOrderPayload } from '@/types'

type TabKey = 'active' | 'PLACED' | 'PREPARING' | 'READY' | 'COLLECTED'

const TABS: { key: TabKey; label: string }[] = [
  { key: 'active',     label: 'Active'    },
  { key: 'PLACED',     label: 'Queued'    },
  { key: 'PREPARING',  label: 'Preparing' },
  { key: 'READY',      label: 'Ready'     },
  { key: 'COLLECTED',  label: 'Completed' },
]

function tabCount(orders: Order[], key: TabKey): number {
  if (key === 'active') return orders.filter((o) => ['PLACED', 'PREPARING', 'READY'].includes(o.status)).length
  return orders.filter((o) => o.status === key).length
}

function filteredOrders(orders: Order[], key: TabKey): Order[] {
  if (key === 'active') return orders.filter((o) => ['PLACED', 'PREPARING', 'READY'].includes(o.status))
  return orders.filter((o) => o.status === key)
}

export default function KitchenPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [connected, setConnected] = useState(false)
  const [activeTab, setActiveTab] = useState<TabKey>('active')

  const { on } = useSocket({
    namespace: 'kitchen',
    onConnect: () => setConnected(true),
    onDisconnect: () => setConnected(false),
  })

  useEffect(() => {
    const offNew = on<SocketOrderPayload>('new_order', ({ order }) => {
      setOrders((prev) => [order, ...prev])
    })
    const offUpdated = on<SocketOrderPayload>('order_updated', ({ order }) => {
      setOrders((prev) => prev.map((o) => (o.id === order.id ? order : o)))
    })
    return () => { offNew(); offUpdated() }
  }, [on])

  useEffect(() => {
    async function load() {
      const today = new Date().toISOString().split('T')[0]
      const res = await fetch(`/api/orders?date=${today}`)
      if (res.ok) setOrders(await res.json())
    }
    load()
  }, [])

  const handleStatusChange = useCallback(async (id: number, status: OrderStatus) => {
    await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
  }, [])

  async function handleReset() {
    if (!confirm('Cancel all active orders? This clears the board for a fresh demo.')) return
    const active = orders.filter((o) => ['PLACED', 'PREPARING', 'READY'].includes(o.status))
    await Promise.all(active.map((o) =>
      fetch(`/api/orders/${o.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'CANCELLED' }),
      })
    ))
  }

  const shown = filteredOrders(orders, activeTab)
  const activeCount = tabCount(orders, 'active')
  const readyCount = tabCount(orders, 'READY')
  const nextTicket = orders.length ? Math.max(...orders.map((o) => o.queueNumber)) + 1 : 1

  const headerActions = (
    <>
      <button
        onClick={handleReset}
        className="text-sm text-muted hover:text-secondary font-semibold hidden sm:block"
      >
        Reset demo
      </button>
      <span
        className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold"
        style={{
          background: connected ? 'var(--st-ready-bg)' : 'var(--st-cancel-bg)',
          color: connected ? 'var(--st-ready-text)' : 'var(--st-cancel-text)',
        }}
      >
        <span
          className={`w-1.5 h-1.5 rounded-full ${connected ? 'animate-pulse' : ''}`}
          style={{ background: connected ? 'var(--st-ready-dot)' : 'var(--st-cancel-dot)' }}
        />
        {connected ? 'Live' : 'Offline'}
      </span>
    </>
  )

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader surface="Kitchen" actions={headerActions} />

      <div className="px-4 sm:px-5 py-4 flex-1">
        {/* Tabs + summary */}
        <div className="flex items-center gap-3 mb-5">
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5 flex-1 min-w-0 no-scrollbar">
            {TABS.map(({ key, label }) => {
              const count = tabCount(orders, key)
              const isActive = activeTab === key
              return (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all shrink-0 ${
                    isActive
                      ? 'bg-ink text-white'
                      : 'bg-surface border border-line text-secondary hover:border-line-strong hover:text-ink'
                  }`}
                >
                  {label}
                  <span
                    className={`text-xs font-black tabular-nums ${isActive ? 'text-white/70' : 'text-faint'}`}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
          <div className="shrink-0 text-sm text-muted tabular-nums hidden md:block">
            <span className="font-bold text-ink">{activeCount}</span> active
            <span className="mx-1.5 text-line-strong">·</span>
            <span className="font-bold text-ink">{readyCount}</span> ready
            <span className="mx-1.5 text-line-strong">·</span>
            next <span className="font-black text-brand">#{nextTicket}</span>
          </div>
        </div>

        {/* Grid */}
        {shown.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-28 text-center">
            <div className="w-14 h-14 rounded-2xl bg-subtle flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-faint" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2" />
              </svg>
            </div>
            <p className="text-ink font-bold">No orders here</p>
            <p className="text-muted text-sm mt-1">New tickets appear the moment a guest checks out.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {shown
              .sort((a, b) => new Date(a.placedAt).getTime() - new Date(b.placedAt).getTime())
              .map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onStatusChange={handleStatusChange}
                />
              ))}
          </div>
        )}
      </div>
    </div>
  )
}
