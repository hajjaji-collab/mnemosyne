import type { Pose } from './reducer'

type Props = {
  pose: Pose
  /** Anomaly "reflet-mnemo": the reflection in the glass shows another face for an instant. */
  strangerInReflection?: boolean
  reflectionAnomaly?: string
}

/**
 * Mnémo: an original hourglass character whose sand flows upward.
 * Decorative (aria-hidden); the surrounding button carries the name.
 */
export function MnemoFigure({ pose, strangerInReflection, reflectionAnomaly }: Props) {
  return (
    <svg viewBox="0 0 64 80" className="mnemo-figure h-full w-full" aria-hidden="true" data-pose={pose}>
      {/* caps */}
      <rect x="6" y="2" width="52" height="8" rx="3" fill="#86601f" />
      <rect x="6" y="70" width="52" height="8" rx="3" fill="#86601f" />
      {/* glass */}
      <path
        d="M12 10 H52 C52 26 38 32 34 40 C38 48 52 54 52 70 H12 C12 54 26 48 30 40 C26 32 12 26 12 10 Z"
        fill="#eef6ff"
        stroke="#141312"
        strokeWidth="2.5"
      />
      {/* sand gathers at the TOP: it flows upward */}
      <path d="M15 12 H49 C48 20 40 25 32 28 C24 25 16 20 15 12 Z" fill="#e0b25a" />
      <g className="mnemo-sand" fill="#c8913a">
        <circle cx="32" cy="44" r="1.2" />
        <circle cx="32" cy="38" r="1.2" />
        <circle cx="32" cy="32" r="1.2" />
      </g>
      <path d="M20 66 C22 60 42 60 44 66 Z" fill="#e0b25a" opacity="0.5" />

      {/* face on the lower bulb */}
      <g className="mnemo-face" fill="#141312" stroke="#141312" strokeLinecap="round">
        {pose === 'happy' ? (
          <>
            <path d="M22 54 q3 -4 6 0" fill="none" strokeWidth="2" />
            <path d="M36 54 q3 -4 6 0" fill="none" strokeWidth="2" />
          </>
        ) : (
          <>
            <circle cx="25" cy="53" r="3.2" fill="#fff" strokeWidth="1.2" />
            <circle cx="39" cy="53" r="3.2" fill="#fff" strokeWidth="1.2" />
            <circle cx={pose === 'worried' ? 25 : 25.8} cy={pose === 'worried' ? 52 : 53.5} r="1.6" stroke="none" />
            <circle cx={pose === 'worried' ? 39 : 39.8} cy={pose === 'worried' ? 52 : 53.5} r="1.6" stroke="none" />
          </>
        )}
        {pose === 'worried' && (
          <>
            <path d="M21 48 l7 -2" fill="none" strokeWidth="1.6" />
            <path d="M43 48 l-7 -2" fill="none" strokeWidth="1.6" />
          </>
        )}
        {pose === 'talking' && <ellipse cx="32" cy="61" rx="3" ry="2.4" stroke="none" />}
        {pose === 'happy' && <path d="M27 59 q5 5 10 0" fill="none" strokeWidth="2" />}
        {pose === 'worried' && <path d="M27 62 q2.5 -2 5 0 q2.5 2 5 0" fill="none" strokeWidth="1.6" />}
        {pose === 'idle' && <path d="M29 61 h6" fill="none" strokeWidth="2" />}
      </g>

      {/* reflection in the glass */}
      <g data-anomaly={reflectionAnomaly} className="mnemo-reflection">
        <path d="M44 14 C44 20 40 24 37 26" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
        {strangerInReflection ? (
          <g fill="#8e2b22">
            <circle cx="46" cy="58" r="2.2" />
            <path d="M43 62 h6" stroke="#8e2b22" strokeWidth="1.2" />
          </g>
        ) : (
          <g fill="#9fb3d9">
            <circle cx="45" cy="58" r="0.9" />
            <circle cx="48" cy="58" r="0.9" />
          </g>
        )}
      </g>
    </svg>
  )
}
