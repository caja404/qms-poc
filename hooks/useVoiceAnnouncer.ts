'use client'

import { useRef, useCallback } from 'react'

export function useVoiceAnnouncer(lang = 'en-US', enabled = true) {
  const queueRef = useRef<string[]>([])
  const speakingRef = useRef(false)

  const processQueue = useCallback(() => {
    if (speakingRef.current || !queueRef.current.length) return
    if (!('speechSynthesis' in window)) return

    const text = queueRef.current.shift()!
    speakingRef.current = true

    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = lang
    utter.rate = 0.9
    utter.pitch = 1
    utter.volume = 1

    utter.onend = () => {
      speakingRef.current = false
      processQueue()
    }
    utter.onerror = () => {
      speakingRef.current = false
      processQueue()
    }

    window.speechSynthesis.speak(utter)
  }, [lang])

  const announce = useCallback(
    (text: string) => {
      if (!enabled) return
      queueRef.current.push(text)
      processQueue()
    },
    [enabled, processQueue]
  )

  return { announce }
}
