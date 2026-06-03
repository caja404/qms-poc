'use client'

import { useState, useEffect, use } from 'react'
import { StatusStepper } from '@/components/order/StatusStepper'
import { CraveMark } from '@/components/shared/Brand'
import { useSocket } from '@/hooks/useSocket'
import { useVoiceAnnouncer } from '@/hooks/useVoiceAnnouncer'
import type { Order, OrderItem, OrderStatus, SocketOrderPayload } from '@/types'
import { formatDistanceToNow } from 'date-fns'

const HERO: Record<OrderStatus, { eyebrow: string; title: string; sub: string; tone: string }> = {
  PLACED:    { eyebrow: "You're in the queue", title: 'Order received', sub: 'The kitchen will start on it shortly.', tone: 'queued' },
  PREPARING: { eyebrow: 'On the grill', title: 'Being prepared', sub: 'Your order is being cooked right now.', tone: 'prep' },
  READY:     { eyebrow: 'Come and get it', title: 'Ready for pickup', sub: 'Head to the counter with your number.', tone: 'ready' },
  COLLECTED: { eyebrow: 'All done', title: 'Collected', sub: 'Enjoy your meal. Thanks for choosing Crave.', tone: 'done' },
  CANCELLED: { eyebrow: 'Cancelled', title: 'Order cancelled', sub: 'Please check with our staff at the counter.', tone: 'cancel' },
}

const TONE: Record<string, { bg: string; text: string; sub: string }> = {
  queued: { bg: 'var(--st-queued-bg)', text: 'var(--st-queued-text)', sub: 'var(--text-muted)' },
  prep:   { bg: 'var(--st-prep-bg)',   text: 'var(--st-prep-text)',   sub: 'var(--st-prep-text)' },
  ready:  { bg: 'var(--st-ready-dot)', text: '#fff',                  sub: 'oklch(1 0 0 / 0.85)' },
  done:   { bg: 'var(--crave-ink)',    text: '#fff',                  sub: 'oklch(1 0 0 / 0.7)' },
  cancel: { bg: 'var(--st-cancel-bg)', text: 'var(--st-cancel-text)', sub: 'var(--st-cancel-text)' },
}

export default function OrderTrackerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [settings, setSettings] = useState({ voiceEnabled: true, voiceLang: 'en-US', avgPrepMinutes: 5 })

  const { announce } = useVoiceAnnouncer(settings.voiceLang, settings.voiceEnabled)

  const { on } = useSocket({
    namespace: 'customer',
    auth: { orderId: id },
  })

  useEffect(() => {
    async function load() {
      const [orderRes, settingsRes] = await Promise.all([
        fetch(`/api/orders/${id}`),
        fetch('/api/settings'),
      ])
      if (orderRes.ok) setOrder(await orderRes.json())
      if (settingsRes.ok) {
        const s = await settingsRes.json()
        setSettings({ voiceEnabled: s.voiceEnabled, voiceLang: s.voiceLang, avgPrepMinutes: s.avgPrepMinutes })
      }
      setLoading(false)
    }
    load()
  }, [id])

  useEffect(() => {
    const off = on<SocketOrderPayload>('order_updated', ({ order: updated }) => {
      if (String(updated.id) !== id) return
      setOrder(updated)
      if (updated.status === 'READY') {
        const counter = updated.assignedCounter ?? 'the counter'
        announce(`Order ${updated.queueNumber} is ready. Please proceed to ${counter}.`)
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          navigator.vibrate([200, 100, 200])
        }
      }
    })
    return off
  }, [on, id, announce])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--crave-bg)' }}>
        <div className="w-8 h-8 rounded-full border-2 border-flame border-t-transparent animate-spin" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6" style={{ background: 'var(--crave-bg)' }}>
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-subtle">
            <CraveMark size={32} />
          </div>
          <p className="text-lg font-bold text-crave-ink">Order not found</p>
          <p className="text-muted text-sm mt-1">This ticket may have expired or been cleared.</p>
        </div>
      </div>
    )
  }

  const items: OrderItem[] = JSON.parse(order.items)
  const status = order.status as OrderStatus
  const hero = HERO[status]
  const tone = TONE[hero.tone]
  const isReady = status === 'READY'

  return (
    <div className="min-h-screen pb-10" style={{ background: 'var(--crave-bg)' }}>
      {/* Crave header */}
      <header className="bg-surface border-b border-line px-5 h-14 flex items-center gap-2.5 sticky top-0 z-(--z-sticky)">
        <CraveMark size={26} />
        <span className="font-extrabold text-crave-ink">Crave</span>
        <span className="ml-auto text-xs font-semibold text-muted">Order tracker</span>
      </header>

      <div className="max-w-sm mx-auto px-5 pt-7">
        {/* Queue number */}
        <div className="text-center mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-flame mb-1.5">Your number</p>
          <div className="text-[6.5rem] font-black text-crave-ink leading-[0.9] tabular-nums">
            {order.queueNumber}
          </div>
          <p className="text-sm text-muted mt-1.5 font-semibold">Ticket {order.ticketLabel}</p>
        </div>

        {/* Status hero */}
        <div
          className="relative overflow-hidden rounded-2xl p-5 mb-4 text-center"
          style={{ background: tone.bg, boxShadow: isReady ? 'var(--shadow-md)' : 'none' }}
        >
          {isReady && <div className="grid-canvas absolute inset-0 opacity-20" aria-hidden />}
          <div className="relative">
            <p className="text-xs font-bold uppercase tracking-wide mb-1" style={{ color: tone.sub }}>
              {hero.eyebrow}
            </p>
            <p className="text-2xl font-black" style={{ color: tone.text }}>{hero.title}</p>
            <p className="text-sm mt-1 font-medium" style={{ color: tone.sub }}>{hero.sub}</p>
            {isReady && order.assignedCounter && (
              <div className="mt-3 inline-flex items-center gap-2 rounded-xl bg-white/20 px-4 py-2 backdrop-blur-sm">
                <span className="text-sm font-semibold text-white/90">Pick up at</span>
                <span className="text-lg font-black text-white">{order.assignedCounter}</span>
              </div>
            )}
          </div>
        </div>

        {/* Stepper */}
        <div className="card p-5 mb-4">
          <StatusStepper status={status} />
        </div>

        {/* Wait estimate (only while queued) */}
        {status === 'PLACED' && (
          <div className="card p-4 mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--st-prep-bg)]">
                <svg className="w-5 h-5" style={{ color: 'var(--st-prep-text)' }} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-bold text-crave-ink">Estimated wait</p>
                <p className="text-xs text-muted">From when you ordered</p>
              </div>
            </div>
            <p className="text-2xl font-black text-crave-ink tabular-nums">~{settings.avgPrepMinutes}m</p>
          </div>
        )}

        {/* Order summary */}
        <div className="card p-4 mb-4">
          <h3 className="text-xs font-bold uppercase tracking-wide text-faint mb-3">Order summary</h3>
          {items.map((item, i) => (
            <div key={i} className="flex justify-between text-sm py-1 text-crave-ink">
              <span className="font-semibold">
                <span className="text-flame font-black">{item.qty}×</span> {item.name}
              </span>
              <span className="text-secondary tabular-nums">₱{(item.price * item.qty).toFixed(2)}</span>
            </div>
          ))}
          <div className="border-t border-line mt-2 pt-2 flex justify-between font-black text-sm text-crave-ink">
            <span>Total</span>
            <span className="tabular-nums">₱{order.totalAmount.toFixed(2)}</span>
          </div>
        </div>

        {/* Footer meta */}
        <div className="flex items-center justify-center gap-2 text-xs">
          <span className="text-muted">
            Placed {formatDistanceToNow(new Date(order.placedAt), { addSuffix: true })}
          </span>
          <span className="text-line-strong">·</span>
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-bold ${
              order.orderType === 'DINE_IN' ? 'bg-brand/10 text-brand' : 'bg-flame/12 text-flame'
            }`}
          >
            {order.orderType === 'DINE_IN' ? 'Dine in' : 'Takeout'}
          </span>
        </div>

        <p className="text-center text-[11px] text-faint mt-6">
          This page updates automatically. Keep it open while you wait.
        </p>
      </div>
    </div>
  )
}
