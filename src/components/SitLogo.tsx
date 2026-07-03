// Logo „Leerstand": Wohnhaus mit vernagelten Fenstern und rissiger Fassade.
import { ANTHRA, RUST, ORANGE } from '../lib/campaign'

const display = { fontFamily: "'Archivo Black', 'Arial Black', sans-serif" }

const COLS = [7, 17, 27]
const ROWS = [12, 21, 30]
// Zwei Fenster sind mit Brettern vernagelt (X), der Rest ist dunkel.
const BOARDED = new Set(['0-0', '2-1'])

export default function SitLogo({ height = 32, dark = false }: { height?: number; dark?: boolean }) {
  const vb = { w: 148, h: 44 }
  const textColor = dark ? '#F6F3EE' : ANTHRA
  return (
    <svg
      height={height}
      width={height * (vb.w / vb.h)}
      viewBox={`0 0 ${vb.w} ${vb.h}`}
      role="img"
      aria-label="Schrott-Immobilien-Tracker Berlin"
    >
      <title>Schrott-Immobilien-Tracker Berlin</title>
      {/* Hauskörper */}
      <rect x="0" y="8" width="40" height="36" rx="2" fill={ANTHRA} />
      {/* schiefes Rost-Dach */}
      <polygon points="-1,9 20,0 41,7 41,11 -1,13" fill={RUST} />
      {/* Riss in der Fassade */}
      <polyline
        points="30,12 27,19 31,25 27,32 30,38 27,44"
        fill="none"
        stroke={ORANGE}
        strokeWidth="1.6"
        strokeLinejoin="round"
        opacity="0.9"
      />
      {COLS.map((cx, ci) =>
        ROWS.map((ry, ri) => {
          const key = `${ci}-${ri}`
          if (BOARDED.has(key)) {
            return (
              <g key={key}>
                <rect x={cx} y={ry} width="6" height="6" fill="#17181B" />
                <line x1={cx} y1={ry} x2={cx + 6} y2={ry + 6} stroke={ORANGE} strokeWidth="1.4" />
                <line x1={cx + 6} y1={ry} x2={cx} y2={ry + 6} stroke={ORANGE} strokeWidth="1.4" />
              </g>
            )
          }
          return <rect key={key} x={cx} y={ry} width="6" height="6" fill="#3A3D44" />
        }),
      )}
      <text x="50" y="35" fontSize="30" textLength="92" lengthAdjust="spacingAndGlyphs" fill={textColor} style={display}>
        SIT
      </text>
    </svg>
  )
}
