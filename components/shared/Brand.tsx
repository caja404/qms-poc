import Link from 'next/link'

/* ---------------------------------------------------------------
   Relay — the product / staff identity (electric indigo + ink)
   The mark is two forward chevrons: an order being handed down
   the line, kiosk → kitchen → counter → guest.
   --------------------------------------------------------------- */

export function RelayMark({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      role="img"
      aria-label="Relay"
    >
      <rect width="24" height="24" rx="7" fill="var(--brand)" />
      <path
        d="M7 7.5 11 12l-4 4.5M12 7.5 16 12l-4 4.5"
        fill="none"
        stroke="var(--brand-contrast)"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function RelayWordmark({
  size = 28,
  surface,
  href = '/',
  onDark = false,
}: {
  size?: number
  surface?: string
  href?: string | null
  onDark?: boolean
}) {
  const inner = (
    <span className="flex items-center gap-2.5">
      <RelayMark size={size} />
      <span className="flex items-baseline gap-2">
        <span
          className="font-bold tracking-tight leading-none"
          style={{ fontSize: size * 0.62, color: onDark ? 'oklch(1 0 0 / 0.9)' : 'var(--ink)' }}
        >
          Relay
        </span>
        {surface && (
          <>
            <span
              className="w-px h-3.5"
              style={{ background: onDark ? 'oklch(1 0 0 / 0.2)' : 'var(--border-strong)' }}
              aria-hidden
            />
            <span
              className="text-xs font-semibold leading-none"
              style={{ color: onDark ? 'oklch(1 0 0 / 0.55)' : 'var(--text-muted)' }}
            >
              {surface}
            </span>
          </>
        )}
      </span>
    </span>
  )

  if (href === null) return inner
  return (
    <Link href={href} className="group inline-flex items-center rounded-lg">
      {inner}
    </Link>
  )
}

/* ---------------------------------------------------------------
   Crave — the demo restaurant the guest sees (flame)
   --------------------------------------------------------------- */

export function CraveMark({
  size = 32,
  className = '',
  onDark = false,
}: {
  size?: number
  className?: string
  onDark?: boolean
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      role="img"
      aria-label="Crave"
    >
      <rect
        width="24"
        height="24"
        rx="8"
        fill={onDark ? 'oklch(1 0 0 / 0.08)' : 'var(--crave-ink)'}
      />
      <path
        d="M13.1 4c.5 2.9-1.4 3.9-2.4 5.3-.9 1.3-2 2.7-2 4.7a5.4 5.4 0 0 0 10.8 0c0-2-.9-3.2-1.8-4.5-.5-.8-1-1.5-1-2.4-.3 1.4-1.3 2-2 2.3.5-2-.4-4.1-1.6-5.4Z"
        fill="var(--crave-flame)"
      />
      <path
        d="M12.4 11.2c.3 1.3-.8 1.7-1.2 2.6-.3.6-.5 1-.5 1.7a2.3 2.3 0 0 0 4.6.1c0-1-.6-1.6-1.1-2.3-.6-.8-.6-1.4-1-2.1-.2.7-.6 1-1.1 1.2.2-.4.1-.8-.2-1.2Z"
        fill="var(--crave-gold)"
      />
    </svg>
  )
}

export function CraveWordmark({
  size = 34,
  onDark = false,
  tagline = false,
}: {
  size?: number
  onDark?: boolean
  tagline?: boolean
}) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <CraveMark size={size} onDark={onDark} />
      <span className="flex flex-col leading-none">
        <span
          className="font-display leading-none"
          style={{
            fontSize: size * 0.74,
            color: onDark ? 'oklch(1 0 0)' : 'var(--crave-ink)',
            letterSpacing: '0.02em',
          }}
        >
          Crave
        </span>
        {tagline && (
          <span
            className="text-[10px] font-semibold uppercase tracking-[0.18em] mt-1"
            style={{ color: onDark ? 'var(--crave-gold)' : 'var(--crave-flame)' }}
          >
            Burgers · Chicken · Shakes
          </span>
        )}
      </span>
    </span>
  )
}
