# Schrott-Immobilien-Tracker Berlin

Dokumentiert Schrott-Immobilien, Geister-Häuser und Spekulationsleerstand in Berlin —
mit Karte, Bezirks-Bilanz, amtlichen Leerstandszahlen und Quellen zu jedem Objekt.
Thematische Variante des Wohnungsbau-Trackers Berlin.

## Stack

TanStack Start + React 19, Drizzle ORM + libsql (`file:./sqlite.db`), Tailwind 4.

## Daten

- `data/recherche.json` — recherchierte Objekte (mit Quellen und Konfidenz-Einstufung)
  und amtliche Kennzahlen (Zensus 2022, Zweckentfremdungsverbot-Berichte der Bezirke).
- Eigentümer-Angaben werden nur übernommen, wenn sie in den verlinkten Quellen
  öffentlich benannt sind.

## Entwicklung (mit Bun)

```bash
bun install
bunx drizzle-kit push       # Schema in sqlite.db anlegen
bun run src/db/seed.ts      # Daten aus data/recherche.json einspielen
bun --bun run dev           # http://localhost:3000
```

Ohne Bun (Node 22+):

```bash
npm install
npx drizzle-kit push
npx -y tsx src/db/seed.ts
npm run dev
```

## Produktion

```bash
docker build -t schrott-immobilien-tracker .
docker run -p 3000:3000 schrott-immobilien-tracker
```

Der Docker-Build legt das Schema an, seedet die Datenbank und baut die App.

## Admin

`/admin` — Passwort über die Umgebungsvariable `ADMIN_PASSWORD` (Default: `schrott2026`).
Dort: CRUD für Objekte, Pflege der Kennzahlen, DB-Export/-Import.
