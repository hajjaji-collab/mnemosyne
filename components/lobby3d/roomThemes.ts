import type { FloorKind } from './textures'

/** The décor of each room's 3D gallery: old museum materials, one modern glow. */
export type Decor = 'serre' | 'vents' | 'observatoire' | 'machines' | 'agora' | 'merveilles'

export type RoomTheme = {
  decor: Decor
  /** Background and fog colour. */
  sky: string
  wall: string
  /** Lower wall panel (wainscot) and cornice. */
  dado: string
  floor: FloorKind
  floorA: string
  floorB: string
  ceiling: string
  /** Picture frames and rails. */
  frame: string
  /** The room's modern glow (lamps, inlays). */
  glow: string
  ambient: number
  /** No ceiling: the observatory opens on the sky. */
  openCeiling?: boolean
  /** Wallpaper drawn on the walls. */
  wallpaper?: 'damask'
}

const themes: Record<string, RoomTheme> = {
  // Palette from a Renaissance gallery: ivory walls, charcoal, ochre gilding, painters' pigments.
  vivant: {
    decor: 'serre', sky: '#d9dccd', wall: '#ece7dc', dado: '#4e6a3f', floor: 'tiles',
    floorA: '#e3dccd', floorB: '#7d6a4c', ceiling: '#eef0e6', frame: '#b8862f', glow: '#9fc48a', ambient: 1.1,
  },
  climat: {
    decor: 'vents', sky: '#d6dde1', wall: '#eeebe5', dado: '#3a6380', floor: 'planks',
    floorA: '#d9c8a8', floorB: '#c6b18c', ceiling: '#f5f3ef', frame: '#b8862f', glow: '#8fb7d4', ambient: 1.1,
  },
  espace: {
    decor: 'observatoire', sky: '#0b0c10', wall: '#2c3454', dado: '#151a2a', floor: 'stars',
    floorA: '#101218', floorB: '#d4a24c', ceiling: '#0b0c10', frame: '#d4a24c', glow: '#7f9de0', ambient: 1.4, openCeiling: true,
  },
  numerique: {
    decor: 'machines', sky: '#141012', wall: '#46303f', dado: '#221720', floor: 'grid',
    floorA: '#1a1217', floorB: '#8a4a77', ceiling: '#120d10', frame: '#c9a46a', glow: '#d08cbf', ambient: 1.4,
  },
  societe: {
    decor: 'agora', sky: '#ece2d6', wall: '#efe6da', dado: '#8e2b22', floor: 'mosaic',
    floorA: '#8e2b22', floorB: '#c8913a', ceiling: '#f7f1e8', frame: '#b8862f', glow: '#e07a5a', ambient: 1.05,
  },
  curiosites: {
    decor: 'merveilles', sky: '#100d0a', wall: '#3a2a1c', dado: '#16120e', floor: 'parquet',
    floorA: '#5a3d22', floorB: '#47301a', ceiling: '#14100c', frame: '#c8913a', glow: '#f0c070', ambient: 1.3, wallpaper: 'damask',
  },
}

export function roomTheme(id: string): RoomTheme {
  return themes[id] ?? themes.vivant
}
