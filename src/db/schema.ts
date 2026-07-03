import { sqliteTable, int, text, real, integer } from 'drizzle-orm/sqlite-core'

// Dokumentierte Schrott-Immobilien, Geister-Häuser und Problem-Leerstände in Berlin.
export const problemProperties = sqliteTable('problem_properties', {
  id: int().primaryKey({ autoIncrement: true }),
  titel: text().notNull(),
  beschreibung: text(),
  lat: real().notNull(),
  lng: real().notNull(),
  // true = keine exakten Koordinaten recherchiert, Punkt liegt im Bezirkszentrum.
  coordsGeschaetzt: integer('coords_geschaetzt', { mode: 'boolean' }).notNull().default(false),
  adresse: text(),
  bezirk: text().notNull(),
  // 'geisterhaus' | 'ruine' | 'spekulationsleerstand' | 'verwahrlost' | 'teilleerstand' | 'saniert_oder_geloest'
  status: text().notNull(),
  // Nur öffentlich belegte Angaben (Presse, BVV-Drucksachen, wem-gehoert.berlin) — Quellen stets verlinkt.
  eigentuemer: text(),
  leerstandSeit: text('leerstand_seit'),
  wohneinheiten: int(),
  // Maßnahmen des Bezirksamts (Zweckentfremdungsverbot, Zwangsgelder, Treuhänder …) als Freitext.
  massnahmen: text(),
  // JSON-Array: [{ titel, url }]
  quellen: text(),
  // 'hoch' | 'mittel' | 'niedrig' — Verlässlichkeit der Recherche.
  konfidenz: text(),
  verifiziert: integer({ mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
})

// Amtliche Kennzahlen zum Wohnungsleerstand (Zensus 2022, Zweckentfremdungsverbot-Berichte …).
export const leerstandStats = sqliteTable('leerstand_stats', {
  id: int().primaryKey({ autoIncrement: true }),
  bezirk: text().notNull(), // Bezirksname, 'Berlin' oder 'Deutschland'
  jahr: int().notNull(),
  kennzahl: text().notNull(), // z.B. 'leerstehende_wohnungen_ermittelt'
  wert: real().notNull(),
  quelle: text(),
})
