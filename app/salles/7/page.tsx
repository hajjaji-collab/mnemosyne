import type { Metadata } from 'next'
import { LostCorridor } from '@/components/anomalies/LostCorridor'

// Anomaly 3: the floor plan's door to "Salle 7". An unknown room would call notFound() at request time,
// which Cache Components renders as a client-side error shell (blank without JavaScript). This static
// page shows the same in-lore 404 to everyone, JavaScript or not.
export const metadata: Metadata = { title: 'Salle introuvable', robots: { index: false } }

export default function SalleSept() {
  return <LostCorridor />
}
