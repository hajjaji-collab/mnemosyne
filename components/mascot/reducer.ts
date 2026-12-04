// Maps museum events to Mnémo's short French lines. Pure: no DOM, no storage.
import type { MuseumEvent } from '@/lib/events'

export type Pose = 'idle' | 'talking' | 'worried' | 'happy'
export type Level = 'discret' | 'normal' | 'bavard'
export type HelpAction = 'copilot' | 'express' | 'why'

export type Line = {
  text: string
  pose: Pose
  /** Lowest intrusion level at which Mnémo says it unprompted. */
  level: 'normal' | 'bavard'
  actions?: HelpAction[]
}

export type MascotContext = {
  rooms: Record<string, { name: string; tagline: string }>
  titles: Record<string, string>
}

export const IDLE_SECONDS = 45

export const GREETING: Line = {
  text: 'Bonjour ! Je suis Mnémo, le sablier qui garde les souvenirs du musée. Mon sable remonte le temps. Je peux préparer votre visite.',
  pose: 'talking',
  level: 'normal',
  actions: ['copilot', 'express', 'why'],
}

export const WHY_FADING: Line = {
  text: 'Je reviens de 2046, et mes souvenirs du futur s’effacent avec le temps. Lisez un souvenir jusqu’au bout, écoutez-le ou suivez une visite : son image redevient nette. Le texte, lui, ne s’efface jamais. Pour tout figer, activez « Mémoire stable » dans les Réglages.',
  pose: 'talking',
  level: 'normal',
}

/** What Mnémo says about an event, or null to stay silent. */
export function react(event: MuseumEvent, ctx: MascotContext): Line | null {
  switch (event.type) {
    case 'enter-room': {
      const room = ctx.rooms[event.room]
      if (!room) return null
      return { text: `Bienvenue dans la salle ${room.name}. ${room.tagline}`, pose: 'talking', level: 'normal' }
    }
    case 'view-exhibit': {
      const title = ctx.titles[event.slug]
      return title ? { text: `« ${title} »… Ce souvenir me revient doucement.`, pose: 'idle', level: 'bavard' } : null
    }
    case 'exhibit-read':
    case 'exhibit-listened':
      return { text: 'Merci ! Ce souvenir a retrouvé toutes ses couleurs.', pose: 'happy', level: 'normal' }
    case 'memory-low':
      return { text: 'Ce souvenir s’efface… lis-le jusqu’au bout pour le sauver !', pose: 'worried', level: 'normal' }
    case 'idle':
      return {
        text: 'Vous hésitez ? Je peux vous proposer la visite express de 5 minutes, ou préparer une visite à votre goût.',
        pose: 'talking',
        level: 'normal',
        actions: ['express', 'copilot'],
      }
    case 'tour-step':
      if (event.step >= event.total) return null // tour-done follows
      return {
        text: event.step === 1 ? 'C’est parti ! Je vous suis, étape par étape.' : `Étape ${event.step} sur ${event.total}. Belle allure !`,
        pose: 'happy',
        level: event.step === 1 ? 'normal' : 'bavard',
      }
    case 'tour-done':
      return { text: 'Visite terminée ! Tous ces souvenirs sont de nouveau nets. Merci de m’avoir aidé.', pose: 'happy', level: 'normal' }
    case 'anomaly-found':
      return event.found >= event.total
        ? {
            text: `Les ${event.total} anomalies… toutes trouvées. Je commence à douter de mes propres souvenirs.`,
            pose: 'worried',
            level: 'normal',
          }
        : { text: `Quoi ?! Vous l’avez vue aussi ? (${event.found} sur ${event.total})`, pose: 'worried', level: 'normal' }
    case 'not-found':
      return {
        text: 'Cette salle ? Je… je ne me souviens pas de l’avoir construite. Revenons au Hall, voulez-vous ?',
        pose: 'worried',
        level: 'normal',
      }
    case 'copilot-open':
      return null
  }
}

/** Whether a line is said unprompted at this intrusion level. "discret" only speaks when asked. */
export function shouldSpeak(line: Line, level: Level): boolean {
  if (level === 'discret') return false
  return line.level === 'normal' || level === 'bavard'
}
