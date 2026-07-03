// Abgeleitete Kennzahlen und Parser für den Schrott-Immobilien-Tracker.
import { STATUS_ORDER, type ObjektStatus } from './status'

export type SchrottObjekt = {
  id: number
  titel: string
  beschreibung: string | null
  lat: number
  lng: number
  coordsGeschaetzt: boolean
  adresse: string | null
  bezirk: string
  status: string
  eigentuemer: string | null
  leerstandSeit: string | null
  wohneinheiten: number | null
  massnahmen: string | null
  quellen: string | null
  konfidenz: string | null
  verifiziert: boolean
}

export type Quelle = { titel: string; url: string }

export function parseQuellen(o: Pick<SchrottObjekt, 'quellen'>): Quelle[] {
  if (!o.quellen) return []
  try {
    const parsed = typeof o.quellen === 'string' ? JSON.parse(o.quellen) : o.quellen
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

/** Objekte, die noch ein Problem sind (alles außer „saniert/gelöst"). */
export function aktiveObjekte<T extends { status: string }>(objekte: T[]): T[] {
  return objekte.filter((o) => o.status !== 'saniert_oder_geloest')
}

/** Summe der betroffenen Wohneinheiten (nur belegte Zahlen). */
export function totalUnits(objekte: Array<Pick<SchrottObjekt, 'wohneinheiten'>>): number {
  return objekte.reduce((sum, o) => sum + (o.wohneinheiten || 0), 0)
}

export type StatusBreakdown = { status: ObjektStatus; count: number; units: number }

export function statusBreakdown(objekte: SchrottObjekt[]): StatusBreakdown[] {
  const map = new Map<string, StatusBreakdown>()
  objekte.forEach((o) => {
    const e = map.get(o.status) || { status: o.status as ObjektStatus, count: 0, units: 0 }
    e.count += 1
    e.units += o.wohneinheiten || 0
    map.set(o.status, e)
  })
  return STATUS_ORDER.filter((s) => map.has(s)).map((s) => map.get(s)!)
}

export type BezirkRank = { bezirk: string; count: number; units: number }

/** Bezirks-Ranking nach Anzahl dokumentierter Objekte (aktive, d.h. ungelöste). */
export function bezirkRanking(objekte: SchrottObjekt[]): BezirkRank[] {
  const map: Record<string, BezirkRank> = {}
  aktiveObjekte(objekte).forEach((o) => {
    if (!map[o.bezirk]) map[o.bezirk] = { bezirk: o.bezirk, count: 0, units: 0 }
    map[o.bezirk].count += 1
    map[o.bezirk].units += o.wohneinheiten || 0
  })
  return Object.values(map).sort((a, b) => b.count - a.count || b.units - a.units)
}

export function fmt(n: number): string {
  return n.toLocaleString('de-DE')
}

// ---------------------------------------------------------------------------
// Amtliche Kennzahlen (leerstand_stats)
// ---------------------------------------------------------------------------

export type StatRow = {
  id: number
  bezirk: string
  jahr: number
  kennzahl: string
  wert: number
  quelle: string | null
}

export function statWert(stats: StatRow[], kennzahl: string, bezirk: string, jahr?: number): number | null {
  const row = stats.find(
    (s) => s.kennzahl === kennzahl && s.bezirk === bezirk && (jahr === undefined || s.jahr === jahr),
  )
  return row ? row.wert : null
}

export type BezirkJahresSerie = { bezirk: string; werte: Array<{ jahr: number; wert: number }> }

/** Gruppiert eine Kennzahl nach Bezirk mit aufsteigender Jahresreihe —
 *  sortiert nach dem Wert des jüngsten Jahres, Berlin/Deutschland-Zeilen ausgenommen. */
export function kennzahlNachBezirk(stats: StatRow[], kennzahl: string): BezirkJahresSerie[] {
  const map = new Map<string, Array<{ jahr: number; wert: number }>>()
  stats
    .filter((s) => s.kennzahl === kennzahl && s.bezirk !== 'Berlin' && s.bezirk !== 'Deutschland')
    .forEach((s) => {
      const list = map.get(s.bezirk) || []
      list.push({ jahr: s.jahr, wert: s.wert })
      map.set(s.bezirk, list)
    })
  return [...map.entries()]
    .map(([bezirk, werte]) => ({ bezirk, werte: werte.sort((a, b) => a.jahr - b.jahr) }))
    .sort((a, b) => (b.werte[b.werte.length - 1]?.wert ?? 0) - (a.werte[a.werte.length - 1]?.wert ?? 0))
}

/** Kennzahlen eines Bezirks für die Detailseiten-Seitenleiste — jüngstes Jahr je Kennzahl. */
export function bezirkKennzahlen(stats: StatRow[], bezirk: string): StatRow[] {
  const map = new Map<string, StatRow>()
  stats
    .filter((s) => s.bezirk === bezirk)
    .forEach((s) => {
      const prev = map.get(s.kennzahl)
      if (!prev || s.jahr > prev.jahr) map.set(s.kennzahl, s)
    })
  return [...map.values()]
}

export const KENNZAHL_LABEL: Record<string, string> = {
  leerstehende_wohnungen_zensus: 'Leerstehende Wohnungen (Zensus)',
  leerstandsquote_wohnungen_zensus_prozent: 'Leerstandsquote (Zensus, %)',
  anteil_leerstand_12plus_monate_prozent: 'Anteil Leerstand über 12 Monate (%)',
  anteil_leerstand_verfuegbar_3monate_prozent: 'Binnen 3 Monaten verfügbar (%)',
  leerstehende_wohnungen_ermittelt: 'Amtlich ermittelte leerstehende Wohnungen',
  wohnungen_wieder_wohnungsmarkt_zugefuehrt: 'Wieder dem Wohnungsmarkt zugeführt',
  zwangsgeldfestsetzungen_leerstand: 'Zwangsgeld-Festsetzungen wegen Leerstands',
  bussgeldbescheide_leerstand_anzahl: 'Bußgeldbescheide wegen Leerstands',
  bussgeldbescheide_leerstand_summe_euro: 'Bußgelder wegen Leerstands (Euro)',
  zweckentfremdungsverfahren_amtsverfahren_leerstand: 'Zweckentfremdung: Amtsverfahren Leerstand',
  zweckentfremdungsverfahren_antragsverfahren_leerstand: 'Zweckentfremdung: Antragsverfahren Leerstand',
  zweckentfremdungsverfahren_amtsermittlungen_leerstand: 'Zweckentfremdung: Amtsermittlungen Leerstand',
  zweckentfremdungsverfahren_ermittelt_gesamt_leerstand: 'Zweckentfremdung: ermittelte Leerstände',
  zweckentfremdungsverfahren_leerstand: 'Zweckentfremdungsverfahren Leerstand',
}

export function kennzahlLabel(k: string): string {
  return KENNZAHL_LABEL[k] ?? k
}

// ---------------------------------------------------------------------------
// Slugs
// ---------------------------------------------------------------------------

/** SEO-Slug für Objekt-Detailseiten: kebab-case-Titel + ID. Die ID am Ende ist maßgeblich. */
export function objektSlug(o: { id: number; titel: string }): string {
  const base = o.titel
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '')
  return `${base}-${o.id}`
}

/** Liest die Objekt-ID aus einem Slug ("...-12" → 12). */
export function idFromSlug(slug: string): number {
  return Number(slug.split('-').pop())
}
