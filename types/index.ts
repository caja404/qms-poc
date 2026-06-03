export type OrderStatus = 'PLACED' | 'PREPARING' | 'READY' | 'COLLECTED' | 'CANCELLED'
export type OrderType = 'DINE_IN' | 'TAKEOUT'

export interface OrderItem {
  name: string
  qty: number
  price: number
}

export interface Order {
  id: number
  queueNumber: number
  ticketLabel: string
  items: string
  totalAmount: number
  status: OrderStatus
  assignedCounter: string | null
  orderType: OrderType
  placedAt: string
  readyAt: string | null
  collectedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface Settings {
  id: number
  storeName: string
  counters: string
  voiceEnabled: boolean
  voiceLang: string
  avgPrepMinutes: number
  autoCallEnabled: boolean
}

export interface MenuItem {
  id: number
  name: string
  price: number
  category: string
  image?: string
  tagline?: string
}

export interface CartItem extends MenuItem {
  qty: number
}

export interface SocketOrderPayload {
  order: Order
}

export interface SocketDisplayPayload {
  ready: Order[]
  preparing: Order[]
}
