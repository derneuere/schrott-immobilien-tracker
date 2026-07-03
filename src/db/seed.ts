import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { drizzle } from 'drizzle-orm/libsql'
import { createClient } from '@libsql/client'
import { problemProperties, leerstandStats } from './schema'

const client = createClient({ url: 'file:./sqlite.db' })
const db = drizzle(client)

type RechercheQuelle = { titel: string; url: string }

type RechercheObjekt = {
  titel: string
  adresse: string | null
  bezirk: string
  lat: number | null
  lng: number | null
  status: string
  eigentuemer: string | null
  leerstandSeit: string | null
  wohneinheiten: number | null
  massnahmen: string | null
  beschreibung: string | null
  quellen: RechercheQuelle[]
  verifiziert: boolean
  konfidenz: string
}

type RechercheStatistik = {
  bezirk: string
  jahr: number
  kennzahl: string
  wert: number
  quelle: string
}

type Recherche = {
  objekte: RechercheObjekt[]
  aussortiert: unknown[]
  statistik: RechercheStatistik[]
}

// Ungefähre geografische Zentren der 12 Berliner Bezirke — Fallback für
// Objekte ohne recherchierte Koordinaten (werden als coordsGeschaetzt markiert).
const BEZIRK_ZENTREN: Record<string, { lat: number; lng: number }> = {
  'Charlottenburg-Wilmersdorf': { lat: 52.5, lng: 13.29 },
  'Friedrichshain-Kreuzberg': { lat: 52.5065, lng: 13.4265 },
  Lichtenberg: { lat: 52.5355, lng: 13.5 },
  'Marzahn-Hellersdorf': { lat: 52.5225, lng: 13.5877 },
  Mitte: { lat: 52.5316, lng: 13.3644 },
  'Neukölln': { lat: 52.4415, lng: 13.4433 },
  Pankow: { lat: 52.5983, lng: 13.4327 },
  Reinickendorf: { lat: 52.6058, lng: 13.2957 },
  Spandau: { lat: 52.5361, lng: 13.1873 },
  'Steglitz-Zehlendorf': { lat: 52.4335, lng: 13.2417 },
  'Tempelhof-Schöneberg': { lat: 52.4433, lng: 13.3736 },
  'Treptow-Köpenick': { lat: 52.4405, lng: 13.5825 },
}

/** Normalisiert Bezirksangaben wie "Mitte (Ortsteil Wedding)" auf den amtlichen Bezirksnamen. */
function normalizeBezirk(bezirk: string): string {
  const base = bezirk.replace(/\s*\(.*\)\s*$/, '').trim()
  return BEZIRK_ZENTREN[base] ? base : bezirk.trim()
}

async function seed() {
  const jsonPath = resolve('./data/recherche.json')
  const recherche: Recherche = JSON.parse(readFileSync(jsonPath, 'utf-8'))

  // Idempotent: vorhandene Zeilen löschen, damit ein zweiter Lauf nicht dupliziert.
  await db.delete(problemProperties)
  await db.delete(leerstandStats)

  console.log(`Seeding ${recherche.objekte.length} Objekte...`)
  let geschaetzt = 0
  const rows = recherche.objekte.map((o) => {
    const bezirk = normalizeBezirk(o.bezirk)
    const hatCoords = o.lat != null && o.lng != null
    if (!hatCoords) geschaetzt += 1
    const zentrum = BEZIRK_ZENTREN[bezirk] ?? { lat: 52.52, lng: 13.405 }
    return {
      titel: o.titel,
      beschreibung: o.beschreibung ?? null,
      lat: hatCoords ? (o.lat as number) : zentrum.lat,
      lng: hatCoords ? (o.lng as number) : zentrum.lng,
      coordsGeschaetzt: !hatCoords,
      adresse: o.adresse ?? null,
      bezirk,
      status: o.status,
      eigentuemer: o.eigentuemer ?? null,
      leerstandSeit: o.leerstandSeit ?? null,
      wohneinheiten: o.wohneinheiten ?? null,
      massnahmen: o.massnahmen ?? null,
      quellen: JSON.stringify(o.quellen ?? []),
      konfidenz: o.konfidenz ?? null,
      verifiziert: !!o.verifiziert,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  })
  await db.insert(problemProperties).values(rows)
  if (geschaetzt > 0) {
    console.log(`  davon ${geschaetzt} ohne Koordinaten — Bezirkszentrum verwendet.`)
  }

  console.log(`Seeding ${recherche.statistik.length} Kennzahlen...`)
  await db.insert(leerstandStats).values(
    recherche.statistik.map((s) => ({
      bezirk: s.bezirk,
      jahr: s.jahr,
      kennzahl: s.kennzahl,
      wert: s.wert,
      quelle: s.quelle ?? null,
    })),
  )

  console.log('Seed complete!')
  process.exit(0)
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
