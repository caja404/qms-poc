'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { QRCodeSVG } from 'qrcode.react'
import { RelayWordmark, CraveMark } from '@/components/shared/Brand'
import type { Order } from '@/types'

type Phase = 'loading' | 'empty' | 'scanning' | 'detected' | 'preview'

const STEPS = [
  { n: 1, title: 'Print the ticket', body: 'Every kiosk order prints a ticket carrying a unique QR code tied to that order number.' },
  { n: 2, title: 'Scan with any phone', body: 'No app to install. The guest points their camera and taps the link that pops up.' },
  { n: 3, title: 'Track it live', body: 'The order page updates itself the moment the kitchen advances the ticket, right up to “ready.”' },
]

export default function ScanDemoPage() {
  const [phase, setPhase] = useState<Phase>('loading')
  const [order, setOrder] = useState<Order | null>(null)
  const [origin, setOrigin] = useState('')

  useEffect(() => {
    setOrigin(window.location.origin)
    async function load() {
      try {
        const today = new Date().toISOString().split('T')[0]
        const res = await fetch(`/api/orders?date=${today}`)
        const orders: Order[] = res.ok ? await res.json() : []
        if (!orders.length) {
          setPhase('empty')
          return
        }
        const latest = orders.reduce((a, b) =>
          new Date(a.placedAt).getTime() >= new Date(b.placedAt).getTime() ? a : b
        )
        setOrder(latest)
        setPhase('scanning')
      } catch {
        setPhase('empty')
      }
    }
    load()
  }, [])

  useEffect(() => {
    if (phase === 'scanning') {
      const t = setTimeout(() => setPhase('detected'), 2600)
      return () => clearTimeout(t)
    }
    if (phase === 'detected') {
      const t = setTimeout(() => setPhase('preview'), 850)
      return () => clearTimeout(t)
    }
  }, [phase])

  const rescan = useCallback(() => {
    if (order) setPhase('scanning')
  }, [order])

  const qrValue = order ? `${origin}/order/${order.id}` : origin

  return (
    <main className="min-h-screen bg-crave-ink relative overflow-hidden">
      <div className="grid-canvas-flame absolute inset-0 opacity-50" aria-hidden />

      {/* top bar */}
      <div className="relative h-14 px-5 sm:px-8 flex items-center">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          All screens
        </Link>
        <span className="ml-auto">
          <RelayWordmark href={null} size={24} onDark />
        </span>
      </div>

      <div className="relative mx-auto max-w-5xl px-5 sm:px-8 py-8 lg:py-14 flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
        {/* Explainer */}
        <div className="flex-1 order-2 lg:order-1">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold mb-3">Guest experience</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight text-balance">
            What the guest sees after they order.
          </h1>
          <p className="mt-4 text-white/80 leading-relaxed max-w-md">
            A live mock of the scan-to-track flow. The phone reads the most recent ticket
            and opens the real order page inside it, no separate app to install.
          </p>

          <ol className="mt-8 space-y-4">
            {STEPS.map((s) => (
              <li key={s.n} className="flex gap-3.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-flame text-sm font-black text-white tabular-nums">
                  {s.n}
                </span>
                <div>
                  <p className="font-bold text-white">{s.title}</p>
                  <p className="text-sm text-white/70 leading-snug mt-0.5">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>

          {order && (
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                onClick={rescan}
                disabled={phase === 'scanning' || phase === 'detected'}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-crave-ink hover:bg-white/90 disabled:opacity-50 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992V4.356M3 12a9 9 0 0 1 15.357-6.36L21 8m0 8a9 9 0 0 1-15.357 6.36L3 16" />
                </svg>
                Replay scan
              </button>
              <Link
                href={`/order/${order.id}`}
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/10 transition-colors"
              >
                Open full page
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m9 5 7 7-7 7" />
                </svg>
              </Link>
            </div>
          )}
        </div>

        {/* Phone */}
        <div className="relative order-1 lg:order-2 shrink-0 flex justify-center">
          {/* glow */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] h-[360px] rounded-full blur-3xl pointer-events-none"
            style={{ background: 'radial-gradient(circle, oklch(0.62 0.213 33 / 0.35), transparent 70%)' }}
            aria-hidden
          />
          <Phone>
            {phase === 'loading' && (
              <div className="h-full grid place-items-center bg-crave-ink">
                <div className="w-7 h-7 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              </div>
            )}

            {phase === 'empty' && (
              <div className="h-full grid place-items-center bg-crave-ink px-6 text-center">
                <div>
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
                    <CraveMark size={32} onDark />
                  </div>
                  <p className="font-bold text-white">No order to scan yet</p>
                  <p className="text-sm text-white/60 mt-1.5 leading-snug">
                    Place an order at the kiosk first, then come back to see it tracked here.
                  </p>
                  <Link
                    href="/kiosk"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-flame px-4 py-2.5 text-sm font-bold text-white"
                  >
                    Open the kiosk
                  </Link>
                </div>
              </div>
            )}

            {(phase === 'scanning' || phase === 'detected') && order && (
              <Viewfinder qrValue={qrValue} detected={phase === 'detected'} ticket={order.ticketLabel} />
            )}

            {phase === 'preview' && order && (
              <iframe
                key={order.id}
                src={`/order/${order.id}`}
                title="Guest order tracker"
                className="h-full w-full border-0 bg-white animate-fade-in"
              />
            )}
          </Phone>
        </div>
      </div>
    </main>
  )
}

/* ---- A realistic phone shell (fixed pixel size for reliability) ---- */
function Phone({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="relative rounded-[2.75rem] p-2.5 shrink-0 ring-1 ring-white/10"
      style={{
        width: 300,
        height: 620,
        background: 'linear-gradient(150deg, oklch(0.46 0.012 277), oklch(0.24 0.012 277))',
        boxShadow: '0 40px 90px -20px oklch(0 0 0 / 0.7), inset 0 1px 0 0 oklch(1 0 0 / 0.18)',
      }}
    >
      <span className="absolute -left-0.5 top-28 h-12 w-0.5 rounded-full bg-black/50" />
      <span className="absolute -right-0.5 top-36 h-16 w-0.5 rounded-full bg-black/50" />
      <div className="relative h-full w-full overflow-hidden rounded-[2.25rem] bg-black">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20 h-6 w-32 rounded-b-2xl bg-black" />
        {children}
      </div>
    </div>
  )
}

/* ---- Camera viewfinder that "scans" the ticket QR ---- */
function Viewfinder({ qrValue, detected, ticket }: { qrValue: string; detected: boolean; ticket: string }) {
  return (
    <div className="relative h-full w-full grid place-items-center px-8" style={{ background: 'oklch(0.15 0.008 277)' }}>
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(120% 90% at 50% 42%, transparent 38%, oklch(0 0 0 / 0.6))' }}
        aria-hidden
      />

      <div className="absolute top-9 inset-x-0 text-center px-6">
        <p className="text-xs font-semibold text-white/75">
          {detected ? 'QR code detected' : 'Point your camera at the ticket'}
        </p>
      </div>

      <div className="relative">
        <div className={`relative rounded-2xl bg-white p-4 transition-transform duration-300 ${detected ? 'scale-105' : ''}`}>
          <QRCodeSVG value={qrValue} size={150} />
          {!detected && (
            <div className="pointer-events-none absolute inset-x-3 top-3 bottom-3 overflow-hidden rounded">
              <div
                className="absolute inset-x-0 h-12"
                style={{
                  background: 'linear-gradient(to bottom, transparent, oklch(0.62 0.213 33 / 0.6), transparent)',
                  animation: 'scan-sweep 1.6s ease-in-out infinite',
                }}
              />
            </div>
          )}
        </div>

        {!detected && (['tl', 'tr', 'bl', 'br'] as const).map((c) => (
          <span key={c} className="absolute h-7 w-7" style={cornerStyle(c)} />
        ))}

        {detected && (
          <div className="absolute inset-0 grid place-items-center animate-pop-in">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-flame shadow-flame">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            </div>
          </div>
        )}
      </div>

      <div className="absolute bottom-10 inset-x-0 text-center px-6">
        <p className="text-sm font-bold text-white">
          {detected ? 'Opening your order…' : `Ticket ${ticket}`}
        </p>
        {!detected && <p className="mt-1 text-xs text-white/55">crave.app/order</p>}
      </div>
    </div>
  )
}

function cornerStyle(c: 'tl' | 'tr' | 'bl' | 'br'): React.CSSProperties {
  const o = -10
  const base: React.CSSProperties = { borderColor: 'var(--crave-flame)' }
  switch (c) {
    case 'tl': return { ...base, top: o, left: o, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 8 }
    case 'tr': return { ...base, top: o, right: o, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 8 }
    case 'bl': return { ...base, bottom: o, left: o, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 8 }
    case 'br': return { ...base, bottom: o, right: o, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 8 }
  }
}
