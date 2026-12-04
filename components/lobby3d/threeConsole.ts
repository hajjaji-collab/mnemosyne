'use client'

import { setConsoleFunction } from 'three'

// @react-three/fiber (9.8, its latest release) still creates a THREE.Clock, which three.js r183+ reports as
// deprecated on every canvas. That notice is for the library's authors, not for visitors: drop that one
// message and pass every other three.js log, warning and error through unchanged.
const DEPRECATED_CLOCK = /^THREE\.Clock: This module has been deprecated/

type Level = 'log' | 'warn' | 'error'
setConsoleFunction((type: Level, message: string, ...params: unknown[]) => {
  if (type === 'warn' && DEPRECATED_CLOCK.test(message)) return
  const first = params[0] as { isStackTrace?: boolean; getError?: (m: string) => Error } | undefined
  if (first?.isStackTrace && first.getError) console[type](first.getError(message))
  else console[type](message, ...params)
})
