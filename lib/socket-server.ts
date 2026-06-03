import { Server as SocketIOServer } from 'socket.io'
import type { Server as HTTPServer } from 'http'

const globalForIO = globalThis as unknown as { _io: SocketIOServer | undefined }

export function initSocketServer(httpServer: HTTPServer): SocketIOServer {
  if (globalForIO._io) return globalForIO._io

  const io = new SocketIOServer(httpServer, {
    cors: { origin: '*', methods: ['GET', 'POST'] },
    path: '/socket.io',
  })

  const customer = io.of('/customer')
  customer.on('connection', (socket) => {
    const orderId = socket.handshake.auth?.orderId as string | undefined
    if (orderId) {
      socket.join(`order_${orderId}`)
      console.log(`[socket] customer connected — order ${orderId}`)
    }
    socket.on('disconnect', () => console.log(`[socket] customer disconnected — order ${orderId}`))
  })

  const kitchen = io.of('/kitchen')
  kitchen.on('connection', (socket) => {
    socket.join('kitchen')
    console.log('[socket] kitchen client connected', socket.id)
    socket.on('disconnect', () => console.log('[socket] kitchen client disconnected', socket.id))
  })

  const display = io.of('/display')
  display.on('connection', (socket) => {
    socket.join('display')
    console.log('[socket] display client connected', socket.id)
    socket.on('disconnect', () => console.log('[socket] display client disconnected', socket.id))
  })

  globalForIO._io = io
  return io
}

function getIO(): SocketIOServer | null {
  return globalForIO._io ?? null
}

export function emitNewOrder(order: unknown) {
  const io = getIO()
  if (!io) { console.warn('[socket] emitNewOrder: server not ready'); return }
  const o = order as { id: number; queueNumber: number }
  console.log(`[socket] → new_order #${o.queueNumber}`)
  io.of('/kitchen').to('kitchen').emit('new_order', { order })
}

export function emitOrderUpdated(order: unknown) {
  const io = getIO()
  if (!io) { console.warn('[socket] emitOrderUpdated: server not ready'); return }
  const o = order as { id: number; status: string; queueNumber: number }
  console.log(`[socket] → order_updated #${o.queueNumber} → ${o.status}`)
  io.of('/kitchen').to('kitchen').emit('order_updated', { order })
  io.of('/customer').to(`order_${o.id}`).emit('order_updated', { order })
  io.of('/display').to('display').emit('order_updated', { order })
}

export function emitDisplayRefresh(ready: unknown[], preparing: unknown[]) {
  const io = getIO()
  if (!io) return
  io.of('/display').to('display').emit('display_updated', { ready, preparing })
}
