'use client'

import type { OrderStatus } from '@/types'

const STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'PLACED',    label: 'Placed'   },
  { key: 'PREPARING', label: 'Cooking'  },
  { key: 'READY',     label: 'Ready'    },
  { key: 'COLLECTED', label: 'Done'     },
]

interface StatusStepperProps {
  status: OrderStatus
}

export function StatusStepper({ status }: StatusStepperProps) {
  if (status === 'CANCELLED') {
    return (
      <div className="flex items-center justify-center h-16 rounded-xl bg-[var(--st-cancel-bg)]">
        <span className="text-lg font-bold text-[var(--st-cancel-text)]">Order cancelled</span>
      </div>
    )
  }

  const activeIndex = STEPS.findIndex((s) => s.key === status)
  const isReady = status === 'READY' || status === 'COLLECTED'
  const fillColor = isReady ? 'var(--st-ready-dot)' : 'var(--crave-flame)'

  return (
    <div className="w-full">
      <div className="flex items-start justify-between relative">
        {/* track */}
        <div className="absolute top-5 left-5 right-5 h-1 rounded-full bg-[var(--bg-subtle)] z-0" />
        <div
          className="absolute top-5 left-5 h-1 rounded-full z-0 transition-all duration-700 ease-out"
          style={{
            width: `calc(${(activeIndex / (STEPS.length - 1)) * 100}% - ${activeIndex === 0 ? 0 : 0}px)`,
            background: fillColor,
          }}
        />
        {STEPS.map((step, i) => {
          const done = i < activeIndex
          const active = i === activeIndex
          const color = isReady ? 'var(--st-ready-dot)' : 'var(--crave-flame)'
          return (
            <div key={step.key} className="flex flex-col items-center z-10 flex-1 gap-2">
              <div
                className="relative w-10 h-10 rounded-full flex items-center justify-center font-black text-sm transition-all duration-500"
                style={{
                  background: done || active ? color : 'var(--bg-subtle)',
                  color: done || active ? '#fff' : 'var(--text-faint)',
                  boxShadow: active ? `0 0 0 4px color-mix(in oklch, ${color} 22%, transparent)` : 'none',
                }}
              >
                {active && !isReady && (
                  <span
                    className="absolute inset-0 rounded-full"
                    style={{ animation: 'pulse-ring 1.8s ease-out infinite', boxShadow: `0 0 0 0 ${color}` }}
                    aria-hidden
                  />
                )}
                {done ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24" aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                ) : (
                  <span>{i + 1}</span>
                )}
              </div>
              <span
                className="text-xs font-bold text-center leading-tight"
                style={{ color: done || active ? 'var(--crave-ink)' : 'var(--text-faint)' }}
              >
                {step.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
