import { LostCorridor } from '@/components/anomalies/LostCorridor'

export const metadata = { title: 'Salle introuvable' }

/** In-lore 404: the narrator's memory has a hole here. */
export default function NotFound() {
  return <LostCorridor />
}
