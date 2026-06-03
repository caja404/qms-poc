import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { emitOrderUpdated, emitDisplayRefresh } from '@/lib/socket-server'

const UpdateOrderSchema = z.object({
  status: z.enum(['PLACED', 'PREPARING', 'READY', 'COLLECTED', 'CANCELLED']).optional(),
  assignedCounter: z.string().optional(),
})

async function refreshDisplay() {
  const [ready, preparing] = await Promise.all([
    prisma.order.findMany({ where: { status: 'READY' }, orderBy: { queueNumber: 'asc' } }),
    prisma.order.findMany({ where: { status: 'PREPARING' }, orderBy: { queueNumber: 'asc' } }),
  ])
  emitDisplayRefresh(ready, preparing)
}

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    const order = await prisma.order.findUnique({ where: { id: parseInt(id) } })
    if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(order)
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    const body = await req.json()
    const parsed = UpdateOrderSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues }, { status: 400 })
    const { status, assignedCounter } = parsed.data

    const updateData: Record<string, unknown> = {}
    if (status) {
      updateData.status = status
      if (status === 'READY') updateData.readyAt = new Date()
      if (status === 'COLLECTED') updateData.collectedAt = new Date()
    }
    if (assignedCounter !== undefined) updateData.assignedCounter = assignedCounter

    const order = await prisma.order.update({
      where: { id: parseInt(id) },
      data: updateData,
    })

    emitOrderUpdated(order)
    await refreshDisplay()

    return NextResponse.json(order)
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
