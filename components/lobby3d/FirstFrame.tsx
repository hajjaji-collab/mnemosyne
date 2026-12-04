'use client'

import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'

/**
 * Calls `onReady` once the scene has drawn two frames (the first one compiles the shaders),
 * so the canvas can fade in on a finished picture instead of a black box.
 */
export function FirstFrame({ onReady }: { onReady: () => void }) {
  const frames = useRef(0)
  useFrame(() => {
    frames.current += 1
    if (frames.current === 2) onReady()
  })
  return null
}
