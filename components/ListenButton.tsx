'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { emit } from '@/lib/events'

const noop = () => () => {}
const supported = () => typeof window !== 'undefined' && 'speechSynthesis' in window
const notOnServer = () => false

/** Reads the text aloud with the browser's speech synthesis. Hidden when unsupported (and without JS). */
export function ListenButton({ slug, paragraphs }: { slug: string; paragraphs: string[] }) {
  const available = useSyncExternalStore(noop, supported, notOnServer)
  const [speaking, setSpeaking] = useState(false)
  const runId = useRef(0)

  useEffect(() => () => {
    if (supported()) window.speechSynthesis.cancel()
  }, [])

  if (!available) return null

  function stop() {
    runId.current += 1
    window.speechSynthesis.cancel()
    setSpeaking(false)
  }

  function start() {
    const synth = window.speechSynthesis
    synth.cancel()
    const id = ++runId.current
    const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith('fr'))
    const chunks = paragraphs.filter(Boolean)
    // One utterance per paragraph: long utterances get cut off in some browsers.
    chunks.forEach((text, i) => {
      const u = new SpeechSynthesisUtterance(text)
      u.lang = 'fr-FR'
      if (voice) u.voice = voice
      if (i === chunks.length - 1) {
        u.onend = () => {
          if (runId.current !== id) return
          setSpeaking(false)
          emit({ type: 'exhibit-listened', slug })
        }
      }
      u.onerror = () => {
        if (runId.current === id) setSpeaking(false)
      }
      synth.speak(u)
    })
    setSpeaking(true)
  }

  return (
    <button
      type="button"
      onClick={speaking ? stop : start}
      aria-pressed={speaking}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink px-4 font-bold"
    >
      <span aria-hidden="true">{speaking ? '■' : '▶'}</span>
      {speaking ? 'Arrêter la lecture' : 'Écouter'}
    </button>
  )
}
