'use client'

import { useState, useEffect, useRef } from 'react'
import { CraveMark } from '@/components/shared/Brand'
import { useSocket } from '@/hooks/useSocket'
import { useVoiceAnnouncer } from '@/hooks/useVoiceAnnouncer'
import type { Order, SocketOrderPayload, SocketDisplayPayload } from '@/types'

function Clock() {
  const [time, setTime] = useState('')
  useEffect(() => {
    const fmt = () => setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
    fmt()
    const t = setInterval(fmt, 1000)
    return () => clearInterval(t)
  }, [])
  return <span suppressHydrationWarning>{time}</span>
}

export default function DisplayPage() {
  const [ready, setReady] = useState<Order[]>([])
  const [preparing, setPreparing] = useState<Order[]>([])
  const [highlighted, setHighlighted] = useState<number | null>(null)
  const [settings, setSettings] = useState({ voiceEnabled: true, voiceLang: 'en-US', storeName: 'Crave' })
  const reAnnounceTimers = useRef<Map<number, ReturnType<typeof setInterval>>>(new Map())

  const { announce } = useVoiceAnnouncer(settings.voiceLang, settings.voiceEnabled)
  const { on } = useSocket({ namespace: 'display' })

  useEffect(() => {
    async function load() {
      const today = new Date().toISOString().split('T')[0]
      const [oRes, sRes] = await Promise.all([
        fetch(`/api/orders?date=${today}`),
        fetch('/api/settings'),
      ])
      if (oRes.ok) {
        const all: Order[] = await oRes.json()
        setReady(all.filter((o) => o.status === 'READY'))
        setPreparing(all.filter((o) => o.status === 'PREPARING'))
      }
      if (sRes.ok) {
        const s = await sRes.json()
        setSettings({ voiceEnabled: s.voiceEnabled, voiceLang: s.voiceLang, storeName: s.storeName })
      }
    }
    load()
  }, [])

  function triggerAnnouncement(order: Order) {
    const counter = order.assignedCounter ?? 'the counter'
    announce(`Order ${order.queueNumber}, please proceed to ${counter}.`)
    setHighlighted(order.id)
    setTimeout(() => setHighlighted(null), 4000)
    if (reAnnounceTimers.current.has(order.id)) clearInterval(reAnnounceTimers.current.get(order.id))
    const t = setInterval(() => announce(`Order ${order.queueNumber}, please proceed to ${counter}.`), 30000)
    reAnnounceTimers.current.set(order.id, t)
  }

  useEffect(() => {
    const offDisplay = on<SocketDisplayPayload>('display_updated', ({ ready: r, preparing: p }) => {
      setReady(r); setPreparing(p)
    })
    const offOrder = on<SocketOrderPayload>('order_updated', ({ order }) => {
      if (order.status === 'READY') triggerAnnouncement(order)
      if (order.status === 'COLLECTED' || order.status === 'CANCELLED') {
        const t = reAnnounceTimers.current.get(order.id)
        if (t) { clearInterval(t); reAnnounceTimers.current.delete(order.id) }
      }
    })
    return () => { offDisplay(); offOrder() }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, settings])

  useEffect(() => {
    document.documentElement.requestFullscreen?.().catch(() => {})
    return () => { reAnnounceTimers.current.forEach((t) => clearInterval(t)) }
  }, [])

  return (
    <div className="h-screen flex flex-col cursor-none select-none bg-surface overflow-hidden">
      {/* Header */}
      <header className="bg-crave-ink px-8 h-16 flex items-center gap-3 shrink-0 relative overflow-hidden">
        <div className="grid-canvas-flame absolute inset-0 opacity-40" aria-hidden />
        <div className="relative flex items-center gap-3">
          <CraveMark size={32} onDark />
          <span className="font-display text-2xl text-white leading-none" style={{ letterSpacing: '0.02em' }}>
            Crave
          </span>
          <span className="ml-1 text-sm font-bold uppercase tracking-[0.2em] text-gold">Order pickup</span>
        </div>
        <div className="relative ml-auto font-mono text-xl font-bold text-white/70 tabular-nums">
          <Clock />
        </div>
      </header>

      {/* Two panels */}
      <div className="flex flex-1 overflow-hidden">
        {/* Preparing */}
        <section className="w-1/2 p-6 flex flex-col border-r border-line bg-canvas">
          <div className="flex items-center gap-3 mb-5">
            <span className="w-3 h-3 rounded-full shrink-0" style={{ background: 'var(--st-prep-dot)' }} />
            <h2 className="text-2xl font-extrabold text-ink">Now preparing</h2>
            <span
              className="ml-1 flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-sm font-black tabular-nums"
              style={{ background: 'var(--st-prep-bg)', color: 'var(--st-prep-text)' }}
            >
              {preparing.length}
            </span>
          </div>

          {preparing.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-muted text-lg font-semibold">
              Nothing cooking right now
            </div>
          ) : (
            <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 overflow-y-auto content-start no-scrollbar">
              {preparing.map((order) => (
                <div key={order.id} className="card flex flex-col items-center justify-center py-5">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-faint">Order</div>
                  <div className="text-7xl font-black text-ink leading-none tabular-nums mt-1">{order.queueNumber}</div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Ready */}
        <section className="w-1/2 p-6 flex flex-col" style={{ background: 'var(--st-ready-bg)' }}>
          <div className="flex items-center gap-3 mb-5">
            <span className="w-3 h-3 rounded-full shrink-0" style={{ background: 'var(--st-ready-dot)' }} />
            <h2 className="text-2xl font-extrabold" style={{ color: 'var(--st-ready-text)' }}>Ready to collect</h2>
            <span
              className="ml-1 flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-sm font-black tabular-nums text-white"
              style={{ background: 'var(--st-ready-dot)' }}
            >
              {ready.length}
            </span>
          </div>

          {ready.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-lg font-semibold" style={{ color: 'var(--st-ready-text)' }}>
              No orders ready yet
            </div>
          ) : (
            <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 overflow-y-auto content-start no-scrollbar">
              {ready.map((order) => {
                const isNew = highlighted === order.id
                return (
                  <div
                    key={order.id}
                    className="relative rounded-2xl py-5 text-center transition-all duration-300 bg-surface"
                    style={{
                      boxShadow: isNew ? '0 0 0 4px var(--st-ready-dot), var(--shadow-md)' : 'var(--shadow-sm)',
                      transform: isNew ? 'scale(1.04)' : 'none',
                    }}
                  >
                    <div className="text-[11px] font-bold uppercase tracking-wide text-faint">Order</div>
                    <div
                      className="text-8xl font-black leading-none tabular-nums mt-1"
                      style={{ color: 'var(--st-ready-text)' }}
                    >
                      {order.queueNumber}
                    </div>
                    {order.assignedCounter && (
                      <div className="mt-2 text-sm font-bold text-secondary">{order.assignedCounter}</div>
                    )}
                    {isNew && (
                      <span
                        className="absolute top-3 right-3 text-[10px] font-black uppercase tracking-wide px-2 py-0.5 rounded-full text-white"
                        style={{ background: 'var(--st-ready-dot)' }}
                      >
                        New
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
