// Design-Token des Schrott-Immobilien-Trackers — Rost, Orange, Anthrazit.
// Von Startseite, Objektseiten und Admin geteilt.
import { STATUS_META, statusMeta } from './status'

export const DEEP = '#141518' // Anthrazit-Schwarz (dunkelste Fläche)
export const ANTHRA = '#232529' // Anthrazit
export const RUST = '#B7410E' // Rost
export const ORANGE = '#E8590C' // Signal-Orange
export const AMBER = '#F2A33C' // helles Ocker (Akzente auf dunklem Grund)
export const PAPER = '#F6F3EE' // warmes Off-White
export const SAND = '#E7DFD2' // Sand (Flächen auf hellem Grund)
export const GREEN = '#3E7C59' // „saniert/gelöst"

export const display = { fontFamily: "'Archivo Black', 'Arial Black', sans-serif" } as const
export const body = { fontFamily: "'Archivo', 'Helvetica Neue', sans-serif" } as const

/** Status-Chip (bg/fg/label) — abgeleitet aus STATUS_META. */
export function statusChip(status: string): { bg: string; fg: string; label: string } {
  const meta = statusMeta(status)
  return { bg: meta.color, fg: meta.fg, label: meta.label.toUpperCase() }
}

export { STATUS_META }

export const ARCHIVO_FONT_LINKS = [
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' as const },
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Archivo+Black&family=Archivo:wght@400;500;600;700;800&display=swap',
  },
]
