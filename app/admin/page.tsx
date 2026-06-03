'use client'

import { useState, useEffect } from 'react'
import { AppHeader } from '@/components/shared/AppHeader'
import type { Order, Settings } from '@/types'
import { formatDistanceToNow } from 'date-fns'

type AdminTab = 'stats' | 'orders' | 'settings'

const STATUS_BADGE: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  PLACED:    { bg: 'var(--st-queued-bg)', text: 'var(--st-queued-text)', dot: 'var(--st-queued-dot)', label: 'Queued'    },
  PREPARING: { bg: 'var(--st-prep-bg)',   text: 'var(--st-prep-text)',   dot: 'var(--st-prep-dot)',   label: 'Preparing' },
  READY:     { bg: 'var(--st-ready-bg)',  text: 'var(--st-ready-text)',  dot: 'var(--st-ready-dot)',  label: 'Ready'     },
  COLLECTED: { bg: 'var(--bg-subtle)',    text: 'var(--text-muted)',     dot: 'var(--border-strong)', label: 'Completed' },
  CANCELLED: { bg: 'var(--st-cancel-bg)', text: 'var(--st-cancel-text)', dot: 'var(--st-cancel-dot)', label: 'Cancelled' },
}

export default function AdminPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [, setSettings] = useState<Settings & { counters: string[] } | null>(null)
  const [editSettings, setEditSettings] = useState<{
    storeName: string
    counters: string
    voiceEnabled: boolean
    voiceLang: string
    avgPrepMinutes: number
    autoCallEnabled: boolean
  } | null>(null)
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const [activeTab, setActiveTab] = useState<AdminTab>('stats')
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0])

  useEffect(() => {
    async function load() {
      const [ordersRes, settingsRes] = await Promise.all([
        fetch(`/api/orders?date=${filterDate}`),
        fetch('/api/settings'),
      ])
      if (ordersRes.ok) setOrders(await ordersRes.json())
      if (settingsRes.ok) {
        const s = await settingsRes.json()
        setSettings(s)
        setEditSettings({
          storeName: s.storeName,
          counters: s.counters.join('\n'),
          voiceEnabled: s.voiceEnabled,
          voiceLang: s.voiceLang,
          avgPrepMinutes: s.avgPrepMinutes,
          autoCallEnabled: s.autoCallEnabled,
        })
      }
    }
    load()
  }, [filterDate])

  async function saveSettings() {
    if (!editSettings) return
    setSaving(true)
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...editSettings,
          counters: editSettings.counters.split('\n').map((c) => c.trim()).filter(Boolean),
        }),
      })
      if (res.ok) {
        setSettings(await res.json())
        setSavedAt(Date.now())
        setTimeout(() => setSavedAt(null), 2500)
      }
    } finally {
      setSaving(false)
    }
  }

  async function flushOrders() {
    const active = orders.filter((o) => ['PLACED', 'PREPARING', 'READY'].includes(o.status))
    if (!active.length) { alert('No active orders to cancel.'); return }
    if (!confirm(`Cancel ${active.length} active order(s) for today? This cannot be undone.`)) return
    await Promise.all(active.map((o) =>
      fetch(`/api/orders/${o.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'CANCELLED' }),
      })
    ))
    const res = await fetch(`/api/orders?date=${filterDate}`)
    if (res.ok) setOrders(await res.json())
  }

  const total = orders.length
  const served = orders.filter((o) => o.status === 'COLLECTED').length
  const cancelled = orders.filter((o) => o.status === 'CANCELLED').length
  const avgPrepMs =
    orders
      .filter((o) => o.readyAt && o.placedAt)
      .map((o) => new Date(o.readyAt!).getTime() - new Date(o.placedAt).getTime())
      .reduce((a, b) => a + b, 0) /
    (orders.filter((o) => o.readyAt).length || 1)
  const avgPrepMin = Math.round(avgPrepMs / 60000)

  const TABS: { key: AdminTab; label: string }[] = [
    { key: 'stats',    label: 'Overview' },
    { key: 'orders',   label: 'Orders'   },
    { key: 'settings', label: 'Settings' },
  ]

  const STATS = [
    { label: 'Orders today',  value: total,            sub: 'placed',       accent: 'var(--brand)' },
    { label: 'Served',        value: served,           sub: `of ${total}`,  accent: 'var(--st-ready-dot)' },
    { label: 'Cancelled',     value: cancelled,        sub: `of ${total}`,  accent: 'var(--st-cancel-dot)' },
    { label: 'Avg prep time', value: `${avgPrepMin}m`, sub: 'per order',    accent: 'var(--st-prep-dot)' },
  ]

  const inputClass =
    'w-full border border-line rounded-xl px-3.5 py-2.5 text-sm bg-surface text-ink placeholder:text-faint focus:outline-none focus:border-brand focus:ring-2 focus:ring-[var(--brand-ring)] transition-all'

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader surface="Admin" />

      {/* Sub-nav */}
      <div className="bg-surface border-b border-line px-4 sm:px-5 sticky top-14 z-(--z-sticky)">
        <div className="flex items-center gap-1 max-w-6xl mx-auto">
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`px-4 py-3 text-sm font-bold border-b-2 -mb-px transition-colors ${
                activeTab === key
                  ? 'border-brand text-brand'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
          <div className="ml-auto py-2 flex items-center gap-2">
            <label className="text-xs font-semibold text-muted hidden sm:block">Date</label>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="border border-line rounded-lg px-2.5 py-1.5 text-xs font-medium bg-surface text-secondary focus:outline-none focus:border-brand"
            />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto w-full px-4 sm:px-5 py-6 flex-1">
        {/* Overview */}
        {activeTab === 'stats' && (
          <div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
              {STATS.map(({ label, value, sub, accent }) => (
                <div key={label} className="card p-5 relative overflow-hidden">
                  <div className="absolute top-0 left-0 h-full w-1" style={{ background: accent }} />
                  <div className="text-4xl font-black tabular-nums text-ink">{value}</div>
                  <div className="text-sm font-bold text-secondary mt-1.5">{label}</div>
                  <div className="text-xs text-muted mt-0.5">{sub}</div>
                </div>
              ))}
            </div>

            {orders.length === 0 ? (
              <div className="card p-16 text-center">
                <p className="font-bold text-ink">No orders for this date</p>
                <p className="text-sm text-muted mt-1">Pick another day, or place an order at the kiosk.</p>
              </div>
            ) : (
              <div className="card p-5">
                <h3 className="text-xs font-bold uppercase tracking-wide text-faint mb-3">Throughput by status</h3>
                <StatusBars orders={orders} />
              </div>
            )}
          </div>
        )}

        {/* Orders */}
        {activeTab === 'orders' && (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-170">
                <thead>
                  <tr className="border-b border-line">
                    {['Ticket', 'Items', 'Total', 'Status', 'Counter', 'Type', 'Placed'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-bold text-faint uppercase tracking-wide">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => {
                    const items = JSON.parse(o.items) as { name: string; qty: number }[]
                    const badge = STATUS_BADGE[o.status] ?? STATUS_BADGE.PLACED
                    return (
                      <tr key={o.id} className="border-b border-line-subtle last:border-0 hover:bg-subtle transition-colors">
                        <td className="px-4 py-3 font-black text-ink tabular-nums">#{o.queueNumber}</td>
                        <td className="px-4 py-3 text-secondary max-w-55 truncate">
                          {items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
                        </td>
                        <td className="px-4 py-3 font-bold text-ink tabular-nums">₱{o.totalAmount.toFixed(2)}</td>
                        <td className="px-4 py-3">
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold"
                            style={{ background: badge.bg, color: badge.text }}
                          >
                            <span className="w-1.5 h-1.5 rounded-full" style={{ background: badge.dot }} />
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-muted">{o.assignedCounter ?? '—'}</td>
                        <td className="px-4 py-3 text-muted">{o.orderType === 'DINE_IN' ? 'Dine in' : 'Takeout'}</td>
                        <td className="px-4 py-3 text-faint text-xs">
                          {formatDistanceToNow(new Date(o.placedAt), { addSuffix: true })}
                        </td>
                      </tr>
                    )
                  })}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center py-12 text-muted font-semibold">
                        No orders for this date
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Settings */}
        {activeTab === 'settings' && editSettings && (
          <div className="max-w-lg">
            <div className="card p-6 space-y-5">
              <h2 className="font-extrabold text-ink text-lg">Store settings</h2>

              <div>
                <label className="text-xs font-bold text-secondary block mb-1.5">Store name</label>
                <input
                  value={editSettings.storeName}
                  onChange={(e) => setEditSettings({ ...editSettings, storeName: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-xs font-bold text-secondary block mb-1.5">
                  Counters <span className="font-medium text-faint">(one per line)</span>
                </label>
                <textarea
                  value={editSettings.counters}
                  onChange={(e) => setEditSettings({ ...editSettings, counters: e.target.value })}
                  rows={4}
                  className={`${inputClass} font-mono resize-none`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-secondary block mb-1.5">Voice language</label>
                  <select
                    value={editSettings.voiceLang}
                    onChange={(e) => setEditSettings({ ...editSettings, voiceLang: e.target.value })}
                    className={inputClass}
                  >
                    <option value="en-US">English (US)</option>
                    <option value="en-GB">English (UK)</option>
                    <option value="fil-PH">Filipino</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-secondary block mb-1.5">Avg prep (min)</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={editSettings.avgPrepMinutes}
                    onChange={(e) => setEditSettings({ ...editSettings, avgPrepMinutes: parseInt(e.target.value) || 5 })}
                    className={inputClass}
                  />
                </div>
              </div>

              <label className="flex items-center gap-3 cursor-pointer">
                <span className="relative">
                  <input
                    type="checkbox"
                    checked={editSettings.voiceEnabled}
                    onChange={(e) => setEditSettings({ ...editSettings, voiceEnabled: e.target.checked })}
                    className="sr-only peer"
                  />
                  <span className="block w-10 h-6 rounded-full bg-line peer-checked:bg-brand transition-colors" />
                  <span className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-all peer-checked:translate-x-4" />
                </span>
                <span className="text-sm font-semibold text-ink">Voice announcements enabled</span>
              </label>

              <div className="flex items-center gap-3 pt-2 border-t border-line">
                <button
                  onClick={saveSettings}
                  disabled={saving}
                  className="flex-1 py-2.5 bg-brand hover:bg-brand-hover disabled:opacity-50 text-white font-bold rounded-xl text-sm transition-colors"
                >
                  {saving ? 'Saving…' : savedAt ? 'Saved ✓' : 'Save settings'}
                </button>
                <button
                  onClick={flushOrders}
                  className="py-2.5 px-4 font-bold rounded-xl text-sm border transition-colors"
                  style={{ background: 'var(--st-cancel-bg)', color: 'var(--st-cancel-text)', borderColor: 'transparent' }}
                >
                  End-of-day reset
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function StatusBars({ orders }: { orders: Order[] }) {
  const groups = [
    { key: 'PLACED',    label: 'Queued',    color: 'var(--st-queued-dot)' },
    { key: 'PREPARING', label: 'Preparing', color: 'var(--st-prep-dot)' },
    { key: 'READY',     label: 'Ready',     color: 'var(--st-ready-dot)' },
    { key: 'COLLECTED', label: 'Completed', color: 'var(--st-ready-dot)' },
    { key: 'CANCELLED', label: 'Cancelled', color: 'var(--st-cancel-dot)' },
  ]
  const max = Math.max(1, ...groups.map((g) => orders.filter((o) => o.status === g.key).length))
  return (
    <div className="space-y-2.5">
      {groups.map((g) => {
        const count = orders.filter((o) => o.status === g.key).length
        return (
          <div key={g.key} className="flex items-center gap-3">
            <span className="w-20 text-xs font-semibold text-secondary shrink-0">{g.label}</span>
            <div className="flex-1 h-2.5 rounded-full bg-subtle overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${(count / max) * 100}%`, background: g.color }}
              />
            </div>
            <span className="w-6 text-right text-sm font-bold text-ink tabular-nums">{count}</span>
          </div>
        )
      })}
    </div>
  )
}
