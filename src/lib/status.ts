// Status-Systematik des Schrott-Immobilien-Trackers — ersetzt die Partei-Farben
// des Wohnungsbau-Trackers. Reihenfolge: von „am schlimmsten" bis „gelöst".

export type ObjektStatus =
  | 'geisterhaus'
  | 'ruine'
  | 'spekulationsleerstand'
  | 'verwahrlost'
  | 'teilleerstand'
  | 'saniert_oder_geloest'

export const STATUS_ORDER: ObjektStatus[] = [
  'geisterhaus',
  'ruine',
  'spekulationsleerstand',
  'verwahrlost',
  'teilleerstand',
  'saniert_oder_geloest',
]

export const STATUS_META: Record<ObjektStatus, { label: string; kurz: string; color: string; fg: string }> = {
  geisterhaus: { label: 'Geisterhaus', kurz: 'Geisterhaus', color: '#7A6FA8', fg: '#fff' },
  ruine: { label: 'Ruine', kurz: 'Ruine', color: '#6E655C', fg: '#fff' },
  spekulationsleerstand: { label: 'Spekulationsleerstand', kurz: 'Spekulation', color: '#D9880F', fg: '#1B1A17' },
  verwahrlost: { label: 'Verwahrlost', kurz: 'Verwahrlost', color: '#B7410E', fg: '#fff' },
  teilleerstand: { label: 'Teilleerstand', kurz: 'Teilleerstand', color: '#3D7A8C', fg: '#fff' },
  saniert_oder_geloest: { label: 'Saniert / gelöst', kurz: 'Gelöst', color: '#3E7C59', fg: '#fff' },
}

export const STATUS_OPTIONS = STATUS_ORDER

export function statusMeta(status: string) {
  return STATUS_META[status as ObjektStatus] ?? { label: status, kurz: status, color: '#8A8A8A', fg: '#fff' }
}

export const KONFIDENZ_LABEL: Record<string, string> = {
  hoch: 'hoch',
  mittel: 'mittel',
  niedrig: 'niedrig',
}

export const BEZIRKE = [
  'Charlottenburg-Wilmersdorf',
  'Friedrichshain-Kreuzberg',
  'Lichtenberg',
  'Marzahn-Hellersdorf',
  'Mitte',
  'Neukölln',
  'Pankow',
  'Reinickendorf',
  'Spandau',
  'Steglitz-Zehlendorf',
  'Tempelhof-Schöneberg',
  'Treptow-Köpenick',
] as const
