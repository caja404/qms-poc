'use client'

import { useRef, useEffect, useState } from 'react'
import { useReactToPrint } from 'react-to-print'
import { QRCodeSVG } from 'qrcode.react'
import { CraveMark } from '@/components/shared/Brand'
import type { Order, OrderItem } from '@/types'

interface TicketModalProps {
  order: Order
  onClose: () => void
  baseUrl: string
}

const AUTO_CLOSE_SECONDS = 20

export function TicketModal({ order, onClose, baseUrl }: TicketModalProps) {
  const printRef = useRef<HTMLDivElement>(null)
  const qrUrl = `${baseUrl}/order/${order.id}`
  const items: OrderItem[] = JSON.parse(order.items)
  const [remaining, setRemaining] = useState(AUTO_CLOSE_SECONDS)

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Crave-Ticket-${order.ticketLabel}`,
  })

  useEffect(() => {
    const tick = setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000)
    const timer = setTimeout(onClose, AUTO_CLOSE_SECONDS * 1000)
    return () => {
      clearInterval(tick)
      clearTimeout(timer)
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-4 animate-fade-in"
      style={{ zIndex: 1300, background: 'oklch(0.18 0.02 277 / 0.75)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <div
        className="bg-surface rounded-3xl max-w-sm w-full relative animate-pop-in overflow-hidden flex flex-col max-h-[calc(100dvh-2rem)]"
        style={{ boxShadow: 'var(--shadow-lg)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close */}
        <button
          onClick={onClose}
          aria-label="Close ticket"
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-xl bg-black/5 hover:bg-black/10 flex items-center justify-center text-secondary transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Printable ticket */}
        <div ref={printRef} className="overflow-y-auto min-h-0 flex-1">
          {/* Brand banner */}
          <div className="bg-crave-ink px-6 pt-6 pb-7 text-center relative overflow-hidden">
            <div className="grid-canvas-flame absolute inset-0 opacity-50" aria-hidden />
            <div className="relative">
              <div className="flex justify-center mb-4">
                <CraveMark size={40} onDark />
              </div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">Order confirmed</p>
              <div className="mt-2 text-7xl font-black text-white leading-none tabular-nums">
                {order.queueNumber}
              </div>
              <p className="text-sm text-white/60 mt-2 font-semibold">Ticket {order.ticketLabel}</p>
            </div>
          </div>

          {/* QR */}
          <div className="px-6 -mt-4 relative">
            <div className="bg-surface rounded-2xl border border-line shadow-sm p-4 flex items-center gap-4">
              <div className="rounded-xl border border-line p-2 bg-white shrink-0">
                <QRCodeSVG value={qrUrl} size={92} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-crave-ink">Track it on your phone</p>
                <p className="text-xs text-muted mt-1 leading-snug">
                  Scan this code to watch your order move from the kitchen to the counter, live.
                </p>
              </div>
            </div>
          </div>

          {/* Items */}
          <div className="px-6 pt-5">
            <div className="rounded-2xl bg-subtle border border-line-subtle p-4">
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

            <div className="flex items-center justify-between gap-3 mt-3">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                  order.orderType === 'DINE_IN'
                    ? 'bg-brand/10 text-brand'
                    : 'bg-flame/12 text-flame'
                }`}
              >
                {order.orderType === 'DINE_IN' ? 'Dine in' : 'Takeout'}
              </span>
              {order.assignedCounter && (
                <span className="text-xs font-semibold text-secondary">
                  Pickup at <span className="text-crave-ink font-bold">{order.assignedCounter}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="p-6 pt-4 shrink-0 border-t border-line-subtle">
          <div className="flex gap-2.5">
            <button
              onClick={() => handlePrint()}
              className="flex-1 py-3 bg-crave-ink hover:bg-flame text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 transition-colors focus-flame"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.6} viewBox="0 0 24 24" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5Zm-3 0h.008v.008H15V10.5Z" />
              </svg>
              Print ticket
            </button>
            <button
              onClick={onClose}
              className="flex-1 py-3 bg-subtle hover:bg-line text-crave-ink font-bold rounded-xl text-sm transition-colors"
            >
              Done
            </button>
          </div>
          <p className="text-center text-xs text-muted mt-3 tabular-nums">
            New order in {remaining}s
          </p>
        </div>
      </div>
    </div>
  )
}
