'use client'

import { useEffect, useRef, useCallback } from 'react'
import { io, Socket } from 'socket.io-client'

type UseSocketOptions = {
  namespace: string
  auth?: Record<string, unknown>
  onConnect?: () => void
  onDisconnect?: () => void
}

export function useSocket(options: UseSocketOptions) {
  const { namespace, auth, onConnect, onDisconnect } = options
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    const socket = io(`/${namespace}`, {
      path: '/socket.io',
      auth,
      transports: ['websocket', 'polling'],
    })

    socketRef.current = socket

    if (onConnect) socket.on('connect', onConnect)
    if (onDisconnect) socket.on('disconnect', onDisconnect)

    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [namespace])

  const on = useCallback(<T = unknown>(event: string, handler: (data: T) => void) => {
    socketRef.current?.on(event, handler)
    return () => {
      socketRef.current?.off(event, handler)
    }
  }, [])

  const off = useCallback((event: string, handler?: (...args: unknown[]) => void) => {
    if (handler) socketRef.current?.off(event, handler)
    else socketRef.current?.off(event)
  }, [])

  return { socket: socketRef, on, off }
}
