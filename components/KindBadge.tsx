import type { ExhibitKind } from '@/lib/museum/catalogue'

/** "Fait réel" / "Souvenir du futur": text + icon, never colour alone. */
export function KindBadge({ kind, size = 'md' }: { kind: ExhibitKind; size?: 'sm' | 'md' }) {
  const fait = kind === 'fait'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border-2 font-bold ${
        size === 'sm' ? 'px-2 text-xs' : 'px-3 py-0.5 text-sm'
      } ${fait ? 'border-fait text-fait' : 'border-futur text-futur'}`}
    >
      <span aria-hidden="true">{fait ? '✔' : '✧'}</span>
      {fait ? 'Fait réel' : 'Souvenir du futur'}
    </span>
  )
}
