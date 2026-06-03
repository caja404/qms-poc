import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getNextQueueNumber, assignCounter, formatTicketLabel } from '@/lib/order-utils'
import { emitNewOrder } from '@/lib/socket-server'

const CreateOrderSchema = z.object({
  items: z.array(z.object({ name: z.string(), qty: z.number(), price: z.number() })),
  orderType: z.enum(['DINE_IN', 'TAKEOUT']).default('DINE_IN'),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { items, orderType } = CreateOrderSchema.parse(body)
    const totalAmount = items.reduce((sum, i) => sum + i.price * i.qty, 0)
    const queueNumber = await getNextQueueNumber()
    const assignedCounter = await assignCounter()
    const ticketLabel = formatTicketLabel(queueNumber)

    const order = await prisma.order.create({
      data: {
        queueNumber,
        ticketLabel,
        items: JSON.stringify(items),
        totalAmount,
        status: 'PLACED',
        assignedCounter,
        orderType,
      },
    })

    emitNewOrder(order)
    return NextResponse.json(order, { status: 201 })
  } catch (err) {
    if (err instanceof z.ZodError) return NextResponse.json({ error: err.issues }, { status: 400 })
    console.error(err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const dateParam = searchParams.get('date')

    let where = {}
    if (dateParam) {
      const start = new Date(dateParam)
      start.setHours(0, 0, 0, 0)
      const end = new Date(dateParam)
      end.setHours(23, 59, 59, 999)
      where = { placedAt: { gte: start, lte: end } }
    }

    const orders = await prisma.order.findMany({
      where,
      orderBy: { placedAt: 'desc' },
    })
    return NextResponse.json(orders)
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
