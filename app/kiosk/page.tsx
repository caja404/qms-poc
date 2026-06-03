'use client'

import { useState, useCallback } from 'react'
import Link from 'next/link'
import { CraveWordmark } from '@/components/shared/Brand'
import { RelayMark } from '@/components/shared/Brand'
import { MenuGrid } from '@/components/kiosk/MenuGrid'
import { TicketModal } from '@/components/kiosk/TicketModal'
import type { MenuItem, CartItem, Order, OrderType } from '@/types'

export default function KioskPage() {
  const [cart, setCart] = useState<CartItem[]>([])
  const [orderType, setOrderType] = useState<OrderType>('DINE_IN')
  const [submitting, setSubmitting] = useState(false)
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null)
  const [mobileCartOpen, setMobileCartOpen] = useState(false)

  const baseUrl =
    typeof window !== 'undefined'
      ? `${window.location.protocol}//${window.location.host}`
      : 'http://localhost:3000'

  const addToCart = useCallback((item: MenuItem) => {
    setCart((prev) => {
      const ex = prev.find((c) => c.id === item.id)
      if (ex) return prev.map((c) => (c.id === item.id ? { ...c, qty: c.qty + 1 } : c))
      return [...prev, { ...item, qty: 1 }]
    })
  }, [])

  const decrease = useCallback((id: number) => {
    setCart((prev) =>
      prev.map((c) => (c.id === id ? { ...c, qty: c.qty - 1 } : c)).filter((c) => c.qty > 0)
    )
  }, [])

  const total = cart.reduce((s, c) => s + c.price * c.qty, 0)
  const itemCount = cart.reduce((s, c) => s + c.qty, 0)

  async function placeOrder() {
    if (!cart.length) return
    setSubmitting(true)
    setMobileCartOpen(false)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map(({ name, qty, price }) => ({ name, qty, price })),
          orderType,
        }),
      })
      if (!res.ok) throw new Error('Failed')
      setPlacedOrder(await res.json())
    } catch {
      alert('Failed to place order. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  function handleClose() {
    setPlacedOrder(null)
    setCart([])
    setOrderType('DINE_IN')
  }

  const orderTypeToggle = (
    <div className="flex gap-1 p-1 bg-subtle rounded-xl" role="tablist" aria-label="Order type">
      {(['DINE_IN', 'TAKEOUT'] as OrderType[]).map((type) => (
        <button
          key={type}
          role="tab"
          aria-selected={orderType === type}
          onClick={() => setOrderType(type)}
          className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all focus-flame ${
            orderType === type
              ? 'bg-surface text-crave-ink shadow-sm'
              : 'text-muted hover:text-secondary'
          }`}
        >
          {type === 'DINE_IN' ? 'Dine in' : 'Takeout'}
        </button>
      ))}
    </div>
  )

  const cartItems = (compact: boolean) =>
    cart.map((item) => (
      <div key={item.id} className="flex items-center gap-2.5">
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => decrease(item.id)}
            aria-label={`Remove one ${item.name}`}
            className={`rounded-lg border border-line text-secondary hover:bg-subtle flex items-center justify-center font-bold leading-none focus-flame ${compact ? 'w-7 h-7 text-base' : 'w-8 h-8'}`}
          >
            −
          </button>
          <span className={`text-center font-black text-crave-ink tabular-nums ${compact ? 'w-5 text-sm' : 'w-6'}`}>{item.qty}</span>
          <button
            onClick={() => addToCart(item)}
            aria-label={`Add one ${item.name}`}
            className={`rounded-lg border border-line text-secondary hover:bg-subtle flex items-center justify-center font-bold leading-none focus-flame ${compact ? 'w-7 h-7 text-base' : 'w-8 h-8'}`}
          >
            +
          </button>
        </div>
        <span className="flex-1 text-sm text-crave-ink font-semibold truncate">{item.name}</span>
        <span className="text-sm font-bold text-secondary shrink-0 tabular-nums">₱{(item.price * item.qty).toFixed(0)}</span>
      </div>
    ))

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--crave-bg)' }}>
      {placedOrder && <TicketModal order={placedOrder} onClose={handleClose} baseUrl={baseUrl} />}

      {/* Crave brand header */}
      <header className="bg-surface border-b border-line h-16 px-4 sm:px-6 flex items-center gap-3 shrink-0 sticky top-0 z-(--z-sticky)">
        <CraveWordmark size={32} tagline />
        <div className="ml-auto flex items-center gap-3">
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-subtle px-3 py-1.5 text-xs font-semibold text-secondary">
            <span className="w-1.5 h-1.5 rounded-full bg-flame" />
            Self-order kiosk
          </span>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-muted hover:text-secondary hover:bg-subtle transition-colors"
            title="Back to all screens"
          >
            <RelayMark size={18} />
            <span className="hidden sm:inline">Relay demo</span>
          </Link>
        </div>
      </header>

      {/* Desktop / tablet layout */}
      <div className="hidden sm:flex flex-1 overflow-hidden" style={{ isolation: 'isolate' }}>
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="mb-6">
            <h1 className="text-2xl font-extrabold tracking-tight text-crave-ink">Build your order</h1>
            <p className="text-sm text-muted mt-1">Tap any item to add it. Adjust quantities in your order on the right.</p>
          </div>
          <MenuGrid cart={cart} onAdd={addToCart} onRemove={decrease} />
        </div>

        {/* Order rail */}
        <aside className="w-[22rem] bg-surface border-l border-line flex flex-col shrink-0">
          <div className="p-5 flex-1 flex flex-col overflow-y-auto">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-extrabold text-crave-ink text-lg">Your order</h2>
              {itemCount > 0 && (
                <span className="rounded-full bg-flame/12 px-2.5 py-0.5 text-xs font-bold text-flame tabular-nums">
                  {itemCount} item{itemCount !== 1 ? 's' : ''}
                </span>
              )}
            </div>
            {orderTypeToggle}

            <div className="mt-4 flex-1">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-10">
                  <div className="w-14 h-14 rounded-2xl bg-subtle flex items-center justify-center mb-3">
                    <svg className="w-6 h-6 text-faint" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
                    </svg>
                  </div>
                  <p className="text-sm text-secondary font-semibold">Your order is empty</p>
                  <p className="text-xs text-muted mt-1">Tap a dish to get started</p>
                </div>
              ) : (
                <div className="space-y-2.5">{cartItems(true)}</div>
              )}
            </div>
          </div>

          <div className="p-5 border-t border-line">
            <div className="flex items-baseline justify-between mb-4">
              <span className="text-sm font-semibold text-secondary">Total</span>
              <span className="text-3xl font-black text-crave-ink tabular-nums">₱{total.toFixed(2)}</span>
            </div>
            <button
              onClick={placeOrder}
              disabled={submitting || cart.length === 0}
              className="w-full py-4 rounded-2xl text-white font-bold bg-flame hover:bg-flame-hover active:scale-[0.99] disabled:bg-line disabled:text-faint disabled:cursor-not-allowed transition-all shadow-flame disabled:shadow-none focus-flame"
            >
              {submitting
                ? 'Placing order…'
                : cart.length === 0
                  ? 'Add items to continue'
                  : `Place order · ₱${total.toFixed(0)}`}
            </button>
            <p className="text-center text-xs text-muted mt-2.5">Demo only — no payment is taken</p>
          </div>
        </aside>
      </div>

      {/* Mobile layout */}
      <div className="sm:hidden flex-1 overflow-y-auto px-4 py-5 pb-28" style={{ isolation: 'isolate' }}>
        <div className="mb-5">
          <h1 className="text-xl font-extrabold tracking-tight text-crave-ink">Build your order</h1>
          <p className="text-sm text-muted mt-0.5">Tap a dish to add it.</p>
        </div>
        <MenuGrid cart={cart} onAdd={addToCart} onRemove={decrease} />
      </div>

      {/* Mobile sticky cart */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 bg-surface border-t border-line z-(--z-sticky) shadow-[0_-6px_24px_oklch(0.22_0.02_277/0.1)]">
        {mobileCartOpen && cart.length > 0 && (
          <div className="px-4 pt-4 pb-2 border-b border-line max-h-64 overflow-y-auto">
            <div className="mb-3">{orderTypeToggle}</div>
            <div className="space-y-2.5">{cartItems(false)}</div>
          </div>
        )}

        <div className="px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => cart.length > 0 && setMobileCartOpen((o) => !o)}
            className="flex items-center gap-2.5 flex-1 min-w-0"
            aria-label={mobileCartOpen ? 'Collapse order' : 'View order'}
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${itemCount > 0 ? 'bg-flame text-white' : 'bg-subtle text-faint'}`}>
              {itemCount > 0
                ? <span className="text-sm font-black tabular-nums">{itemCount}</span>
                : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
                  </svg>
                )}
            </div>
            <div className="text-left min-w-0">
              {itemCount > 0 ? (
                <>
                  <div className="text-sm font-bold text-crave-ink leading-tight">
                    {itemCount} item{itemCount !== 1 ? 's' : ''}
                    <span className="ml-1 text-faint font-medium text-xs">{mobileCartOpen ? '▼' : '▲'}</span>
                  </div>
                  <div className="text-xs text-muted tabular-nums">₱{total.toFixed(0)} total</div>
                </>
              ) : (
                <div className="text-sm text-muted">Your order is empty</div>
              )}
            </div>
          </button>

          <button
            onClick={placeOrder}
            disabled={submitting || cart.length === 0}
            className="py-3 px-5 rounded-xl text-white font-bold text-sm bg-flame hover:bg-flame-hover active:scale-[0.98] disabled:bg-line disabled:text-faint disabled:cursor-not-allowed transition-all shrink-0 focus-flame"
          >
            {submitting ? 'Placing…' : 'Place order'}
          </button>
        </div>
      </div>
    </div>
  )
}
