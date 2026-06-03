import type { Metadata } from 'next'
import { Inter, Anton } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const anton = Anton({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-anton',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Relay — order flow for fast food',
  description:
    'Relay is the queue platform behind the counter: kiosk ordering, a live kitchen board, a pickup display, and customer order tracking.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`h-full ${inter.variable} ${anton.variable}`}>
      <body className="h-full">{children}</body>
    </html>
  )
}
