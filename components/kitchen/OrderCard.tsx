'use client'

import { useState } from 'react'
import type { Order, OrderStatus, OrderItem } from '@/types'

const ACCENT: Record<string, string> = {
  PLACED:    'var(--st-queued-dot)',
  PREPARING: 'var(--st-prep-dot)',
  READY:     'var(--st-ready-dot)',
  COLLECTED: 'var(--border-strong)',
  CANCELLED: 'var(--st-cancel-dot)',
}

const BADGE: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  PLACED:    { bg: 'var(--st-queued-bg)', text: 'var(--st-queued-text)', dot: 'var(--st-queued-dot)', label: 'Queued'    },
  PREPARING: { bg: 'var(--st-prep-bg)',   text: 'var(--st-prep-text)',   dot: 'var(--st-prep-dot)',   label: 'Preparing' },
  READY:     { bg: 'var(--st-ready-bg)',  text: 'var(--st-ready-text)',  dot: 'var(--st-ready-dot)',  label: 'Ready'     },
  COLLECTED: { bg: 'var(--bg-subtle)',    text: 'var(--text-muted)',     dot: 'var(--border-strong)', label: 'Completed' },
  CANCELLED: { bg: 'var(--st-cancel-bg)', text: 'var(--st-cancel-text)', dot: 'var(--st-cancel-dot)', label: 'Cancelled' },
}

const BTN_LABEL: Record<string, string> = {
  PLACED:    'Start preparing',
  PREPARING: 'Mark ready',
  READY:     'Complete order',
}

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  PLACED: 'PREPARING',
  PREPARING: 'READY',
  READY: 'COLLECTED',
}

const PREV_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  PREPARING: 'PLACED',
  READY: 'PREPARING',
  COLLECTED: 'READY',
}

function formatAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(mins / 60)
  const m = mins % 60
  if (hours > 0) return `${hours}h ${m}m ago`
  if (mins === 0) return 'just now'
  return `${mins}m ago`
}

interface OrderCardProps {
  order: Order
  onStatusChange: (id: number, status: OrderStatus) => Promise<void>
}

export function OrderCard({ order, onStatusChange }: OrderCardProps) {
  const [loading, setLoading] = useState(false)
  const items: OrderItem[] = JSON.parse(order.items)
  const status = order.status as OrderStatus
  const badge = BADGE[status] ?? BADGE.PLACED
  const accent = ACCENT[status] ?? ACCENT.PLACED
  const nextStatus = NEXT_STATUS[status] ?? null
  const prevStatus = PREV_STATUS[status] ?? null
  const isDone = status === 'COLLECTED' || status === 'CANCELLED'
  const urgent = status === 'PLACED' || status === 'PREPARING'

  async function act(newStatus: OrderStatus) {
    setLoading(true)
    try { await onStatusChange(order.id, newStatus) } finally { setLoading(false) }
  }

  return (
    <div className="card overflow-hidden flex flex-col">
      <div className="h-1 w-full" style={{ background: accent }} />

      <div className="p-4 flex flex-col flex-1">
        {/* Header */}
        <div className="flex items-start justify-between mb-1.5">
          <div className="leading-none flex items-baseline">
            <span className="text-faint font-bold text-lg">#</span>
            <span className="text-[2.1rem] font-black text-ink tracking-tight tabular-nums">{order.queueNumber}</span>
          </div>
          <span
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold"
            style={{ background: badge.bg, color: badge.text }}
          >
            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: badge.dot }} />
            {badge.label}
          </span>
        </div>

        {/* Meta */}
        <p className="text-xs text-muted mb-3 font-medium">
          {order.orderType === 'DINE_IN' ? 'Dine in' : 'Takeout'}
          <span className="mx-1.5 text-line-strong">·</span>
          {formatAgo(order.placedAt)}
          {order.assignedCounter && (
            <span className="ml-1.5 font-semibold text-secondary">· {order.assignedCounter}</span>
          )}
        </p>

        {/* Items */}
        <div className="space-y-1 mb-4 flex-1">
          {items.map((item, i) => (
            <div key={i} className="flex items-baseline gap-2 text-sm">
              <span className="text-brand font-black w-7 shrink-0 tabular-nums">{item.qty}×</span>
              <span className="text-ink font-semibold">{item.name}</span>
            </div>
          ))}
        </div>

        {/* Actions */}
        {!isDone ? (
          <div className="flex gap-2 items-center">
            {prevStatus && (
              <button
                onClick={() => act(prevStatus)}
                disabled={loading}
                title="Undo last step"
                aria-label="Undo last step"
                className="w-11 h-11 rounded-xl border border-line bg-surface hover:bg-subtle flex items-center justify-center text-muted hover:text-secondary shrink-0 disabled:opacity-40"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3" />
                </svg>
              </button>
            )}
            {nextStatus && (
              <button
                onClick={() => act(nextStatus)}
                disabled={loading}
                className="flex-1 h-11 rounded-xl text-white text-sm font-bold disabled:opacity-50 transition-colors"
                style={{ background: urgent ? 'var(--brand)' : 'var(--control-ink)' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = urgent ? 'var(--brand-hover)' : 'var(--control-ink-hover)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = urgent ? 'var(--brand)' : 'var(--control-ink)')}
              >
                {loading ? '…' : BTN_LABEL[status]}
              </button>
            )}
          </div>
        ) : (
          <div className="text-xs font-semibold text-faint text-center py-2 border-t border-line-subtle">
            {status === 'COLLECTED' ? 'Collected' : 'Cancelled'}
          </div>
        )}
      </div>
    </div>
  )
}
