import Link from 'next/link'
import { RelayWordmark } from '@/components/shared/Brand'

const SURFACES = [
  {
    href: '/kiosk',
    label: 'Kiosk',
    role: 'Guest · self-order',
    desc: 'Touch-first ordering terminal. Browse the menu, build a cart, print a ticket with a QR code.',
    tileClass: 'bg-flame/12',
    iconClass: 'text-flame',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 0 1-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0 1 15 18.257V17.25m6-12V15a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 15V5.25m18 0A2.25 2.25 0 0 0 18.75 3H5.25A2.25 2.25 0 0 0 3 5.25m18 0H3" />
    ),
  },
  {
    href: '/kitchen',
    label: 'Kitchen',
    role: 'Staff · fulfilment',
    desc: 'The live order queue. Advance tickets through preparing, ready, and collected with one tap.',
    tileClass: 'bg-brand/12',
    iconClass: 'text-brand',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
    ),
  },
  {
    href: '/display',
    label: 'Display board',
    role: 'Public · pickup',
    desc: 'Full-screen TV board for the dining room. Now preparing on the left, ready to collect on the right.',
    tileClass: 'bg-emerald-500/12',
    iconClass: 'text-emerald-600',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 20.25h12m-7.5-3v3m3-3v3m-10.125-3h17.25c.621 0 1.125-.504 1.125-1.125V4.875c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125Z" />
    ),
  },
  {
    href: '/admin',
    label: 'Admin',
    role: 'Manager · back office',
    desc: 'Day-level stats, the full order log, and store settings: counters, prep time, and voice calling.',
    tileClass: 'bg-ink/8',
    iconClass: 'text-ink',
    icon: (
      <>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 0 1 1.45.12l.773.774c.39.389.44 1.002.12 1.45l-.527.737c-.25.35-.272.806-.107 1.204.165.397.505.71.93.78l.893.15c.543.09.94.56.94 1.109v1.094c0 .55-.397 1.02-.94 1.11l-.893.149c-.425.07-.765.383-.93.78-.165.398-.143.854.107 1.204l.527.738c.32.447.27 1.06-.12 1.45l-.774.773a1.125 1.125 0 0 1-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.397.165-.71.505-.781.929l-.149.894c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.148-.894c-.071-.424-.384-.764-.781-.93-.398-.164-.854-.142-1.204.108l-.738.527c-.447.32-1.06.27-1.45-.12l-.773-.774a1.125 1.125 0 0 1-.12-1.45l.527-.737c.25-.35.273-.806.108-1.204-.165-.397-.505-.71-.93-.78l-.894-.15c-.542-.09-.94-.56-.94-1.109v-1.094c0-.55.398-1.02.94-1.11l.894-.149c.424-.07.765-.383.93-.78.165-.398.143-.854-.108-1.204l-.526-.738a1.125 1.125 0 0 1 .12-1.45l.773-.773a1.125 1.125 0 0 1 1.45-.12l.737.527c.35.25.807.272 1.204.107.397-.165.71-.505.78-.929l.15-.894Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
      </>
    ),
  },
]

const FLOW = [
  { label: 'Kiosk', sub: 'order placed' },
  { label: 'Kitchen', sub: 'preparing' },
  { label: 'Counter', sub: 'ready' },
  { label: 'Guest', sub: 'collected' },
]

export default function Home() {
  return (
    <main className="min-h-screen grid-canvas">
      {/* top bar */}
      <div className="h-14 px-5 sm:px-8 flex items-center border-b border-line-subtle bg-surface/70 backdrop-blur-sm">
        <RelayWordmark href={null} size={26} />
        <span className="ml-auto inline-flex items-center gap-2 text-xs font-semibold text-secondary">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-flame opacity-60 animate-ping" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-flame" />
          </span>
          Live demo build
        </span>
      </div>

      <div className="mx-auto max-w-5xl px-5 sm:px-8 pb-16">
        {/* hero */}
        <section className="pt-14 sm:pt-20 pb-10 max-w-3xl">
          <p className="text-sm font-semibold text-brand mb-4">Queue platform for fast food</p>
          <h1 className="text-4xl sm:text-[3.25rem] font-extrabold tracking-tight text-ink leading-[1.04] text-balance">
            One ticket number,
            <br className="hidden sm:block" /> every screen in sync.
          </h1>
          <p className="mt-5 text-lg text-secondary leading-relaxed max-w-xl text-pretty">
            Relay carries an order from the guest&apos;s tap to the tray pickup: a self-order kiosk,
            a live kitchen board, a public pickup display, and real-time tracking on the guest&apos;s
            own phone. Four surfaces, one source of truth.
          </p>

          {/* the relay flow */}
          <div className="mt-8 flex flex-wrap items-center gap-y-3">
            {FLOW.map((step, i) => (
              <div key={step.label} className="flex items-center">
                <div className="rounded-xl border border-line bg-surface px-3.5 py-2 shadow-xs">
                  <div className="text-sm font-bold text-ink leading-none">{step.label}</div>
                  <div className="text-[11px] font-medium text-muted mt-1 leading-none">{step.sub}</div>
                </div>
                {i < FLOW.length - 1 && (
                  <svg
                    className="w-5 h-5 mx-1 text-brand/50 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.5}
                    viewBox="0 0 24 24"
                    aria-hidden
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="m9 5 7 7-7 7" />
                  </svg>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* surfaces */}
        <section>
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-sm font-bold text-ink uppercase tracking-wider">Open a surface</h2>
            <span className="text-xs text-muted">4 connected screens</span>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            {SURFACES.map(({ href, label, role, desc, icon, tileClass, iconClass }, i) => (
              <Link
                key={href}
                href={href}
                className="group relative card p-5 flex gap-4 hover:shadow-md hover:-translate-y-0.5 transition-all animate-fade-up"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${tileClass}`}>
                  <svg
                    width={22}
                    height={22}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.6}
                    viewBox="0 0 24 24"
                    aria-hidden
                    className={iconClass}
                  >
                    {icon}
                  </svg>
                </div>
                <div className="min-w-0 flex-1 pr-14">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-ink">{label}</h3>
                    <span className="text-[11px] font-semibold text-faint shrink-0">{role}</span>
                  </div>
                  <p className="text-sm text-secondary leading-snug mt-1">{desc}</p>
                </div>
                <span
                  className={`absolute bottom-4 right-5 text-sm font-semibold opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all ${iconClass}`}
                  aria-hidden
                >
                  Open →
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* guest experience band */}
        <section className="mt-4">
          <Link
            href="/scan"
            className="group relative block overflow-hidden rounded-2xl border border-line shadow-sm bg-crave-ink"
          >
            <div className="grid-canvas-flame absolute inset-0 opacity-60" aria-hidden />
            <div className="relative flex flex-col sm:flex-row sm:items-center gap-5 p-6 sm:p-7">
              <div className="flex-1">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold mb-2">
                  Guest experience
                </p>
                <h3 className="text-2xl font-bold text-white leading-tight">
                  See exactly what the guest sees when they scan.
                </h3>
                <p className="text-sm mt-2 leading-relaxed" style={{ color: 'oklch(0.86 0.02 60)' }}>
                  A presenter-friendly walkthrough: point a phone at the ticket, watch it
                  &ldquo;scan,&rdquo; then follow the live order status through to pickup.
                </p>
              </div>
              <span className="inline-flex items-center gap-2 self-start sm:self-auto rounded-xl bg-flame px-5 py-3 text-sm font-bold text-white shadow-flame group-hover:bg-flame-hover transition-colors shrink-0">
                Open scan demo
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m9 5 7 7-7 7" />
                </svg>
              </span>
            </div>
          </Link>
        </section>
      </div>
    </main>
  )
}
