import { prisma } from './prisma'

export async function getNextQueueNumber(): Promise<number> {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const count = await prisma.order.count({
    where: { placedAt: { gte: today } },
  })
  return count + 1
}

export async function assignCounter(): Promise<string> {
  const settings = await prisma.settings.findUnique({ where: { id: 1 } })
  const counters: string[] = settings
    ? JSON.parse(settings.counters)
    : ['Counter 1', 'Counter 2', 'Counter 3']

  if (!counters.length) return 'Counter 1'

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const count = await prisma.order.count({
    where: { placedAt: { gte: today }, status: { not: 'CANCELLED' } },
  })
  return counters[count % counters.length]
}

export function formatTicketLabel(queueNumber: number): string {
  return `ORD-${String(queueNumber).padStart(3, '0')}`
}
