'use client'

import * as Dialog from '@radix-ui/react-dialog'
import Link from 'next/link'
import { useState, useSyncExternalStore } from 'react'
import { defaultPrefs, readPrefs, writePrefs, type Prefs } from '@/lib/prefs'

const noop = () => () => {}
const onClient = () => true
const onServer = () => false

const textSizes = [
  { value: 0, label: 'Normale' },
  { value: 1, label: 'Grande' },
  { value: 2, label: 'Très grande' },
] as const

const motions = [
  { value: 'system', label: 'Comme mon appareil' },
  { value: true, label: 'Réduire les animations' },
  { value: false, label: 'Autoriser les animations' },
] as const

const toggles = [
  { key: 'contrast', label: 'Contraste élevé', hint: 'Texte blanc sur fond noir, liens jaunes.' },
  { key: 'legibleFont', label: 'Police très lisible', hint: 'Atkinson Hyperlegible, conçue pour la basse vision.' },
  { key: 'lineSpacing', label: 'Interlignage augmenté', hint: 'Plus d’espace entre les lignes.' },
  {
    key: 'stableMemory',
    label: 'Mémoire stable',
    hint: 'Les images ne s’effacent plus : tous les souvenirs restent nets.',
  },
  {
    key: 'hallway',
    label: 'Couloir 3D entre les pages',
    hint: 'Une courte traversée en 3D (1 seconde) quand vous changez de page, sur ordinateur. Jamais si les animations sont réduites.',
  },
] as const satisfies readonly { key: keyof Prefs; label: string; hint: string }[]

const triggerClass =
  'inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-white px-4 font-bold text-white no-underline hover:bg-white hover:text-night'

/** Display settings, opened from the header. Without JS, the trigger links to the help on /accessibilite. */
export function A11yPanel() {
  const hydrated = useSyncExternalStore(noop, onClient, onServer)
  const [prefs, setPrefs] = useState<Prefs>(defaultPrefs)

  if (!hydrated) {
    return (
      <Link href="/accessibilite#reglages" className={triggerClass}>
        <span aria-hidden="true">⚙</span>
        Réglages
      </Link>
    )
  }

  function update(next: Prefs) {
    setPrefs(next)
    writePrefs(next)
  }

  return (
    <Dialog.Root onOpenChange={(open) => open && setPrefs(readPrefs())}>
      <Dialog.Trigger className={triggerClass}>
        <span aria-hidden="true">⚙</span>
        Réglages
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/60" />
        <Dialog.Content className="fixed inset-x-2 top-2 bottom-2 z-50 mx-auto max-w-lg overflow-y-auto rounded-lg border-2 border-line bg-bg p-5 text-ink shadow-xl sm:top-10 sm:bottom-auto sm:max-h-[calc(100vh-5rem)]">
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="text-2xl">Réglages d&apos;affichage</Dialog.Title>
            <Dialog.Close className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border-2 border-line font-bold hover:border-ink">
              <span aria-hidden="true">✕</span>
              <span className="sr-only">Fermer les réglages</span>
            </Dialog.Close>
          </div>
          <Dialog.Description className="mt-1 text-muted">
            Vos choix s&apos;appliquent tout de suite et restent sur cet appareil.
          </Dialog.Description>

          <form className="mt-5 grid gap-6" onSubmit={(e) => e.preventDefault()}>
            <fieldset className="grid gap-2">
              <legend className="mb-2 text-lg font-bold">Taille du texte</legend>
              {textSizes.map((s) => (
                <label key={s.value} className="flex min-h-11 items-center gap-3">
                  <input
                    type="radio"
                    name="textSize"
                    className="size-5"
                    checked={prefs.textSize === s.value}
                    onChange={() => update({ ...prefs, textSize: s.value })}
                  />
                  {s.label}
                </label>
              ))}
            </fieldset>

            <fieldset className="grid gap-3">
              <legend className="mb-2 text-lg font-bold">Lecture</legend>
              {toggles.map((t) => (
                <label key={t.key} className="flex min-h-11 items-start gap-3">
                  <input
                    type="checkbox"
                    className="mt-1 size-5 shrink-0"
                    checked={prefs[t.key]}
                    onChange={(e) => update({ ...prefs, [t.key]: e.target.checked })}
                    aria-describedby={`aide-${t.key}`}
                  />
                  <span>
                    <span className="font-bold">{t.label}</span>
                    <span id={`aide-${t.key}`} className="block text-sm text-muted">
                      {t.hint}
                    </span>
                  </span>
                </label>
              ))}
            </fieldset>

            <fieldset className="grid gap-2">
              <legend className="mb-2 text-lg font-bold">Animations</legend>
              {motions.map((m) => (
                <label key={String(m.value)} className="flex min-h-11 items-center gap-3">
                  <input
                    type="radio"
                    name="reducedMotion"
                    className="size-5"
                    checked={prefs.reducedMotion === m.value}
                    onChange={() => update({ ...prefs, reducedMotion: m.value })}
                  />
                  {m.label}
                </label>
              ))}
            </fieldset>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => update({ ...defaultPrefs, mascot: prefs.mascot })}
                className="inline-flex min-h-11 items-center rounded-full border-2 border-ink px-4 font-bold"
              >
                Rétablir les réglages par défaut
              </button>
              <Link href="/accessibilite" className="inline-flex min-h-11 items-center">
                Déclaration d&apos;accessibilité
              </Link>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
