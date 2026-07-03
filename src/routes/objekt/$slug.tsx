import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { getObjekte } from '../../server/objekte'
import { getStats } from '../../server/stats'
import { statusMeta } from '../../lib/status'
import {
  bezirkKennzahlen,
  fmt,
  idFromSlug,
  kennzahlLabel,
  objektSlug,
  parseQuellen,
} from '../../lib/design-data'
import { AMBER, ANTHRA, DEEP, ORANGE, PAPER, RUST, display, statusChip } from '../../lib/campaign'
import ObjektMap from '../../components/ObjektMap'
import SitLogo from '../../components/SitLogo'

export const Route = createFileRoute('/objekt/$slug')({
  loader: async ({ params }) => {
    const id = idFromSlug(params.slug)
    const [objekte, stats] = await Promise.all([getObjekte(), getStats()])
    const objekt = objekte.find((o) => o.id === id)
    if (!objekt) throw notFound()
    return {
      objekt,
      bezirkStats: bezirkKennzahlen(stats, objekt.bezirk).slice(0, 4),
    }
  },
  head: ({ loaderData }) => {
    const o = loaderData?.objekt
    const title = o
      ? `${o.titel} — Schrott-Immobilien-Tracker Berlin`
      : 'Objekt — Schrott-Immobilien-Tracker Berlin'
    const desc = o
      ? `${statusMeta(o.status).label} in ${o.bezirk}${o.wohneinheiten ? `, ${fmt(o.wohneinheiten)} Wohnungen betroffen` : ''}: ${(o.beschreibung || o.titel).slice(0, 150)}`
      : 'Objektdetails im Schrott-Immobilien-Tracker Berlin.'
    return {
      meta: [
        { title },
        { name: 'description', content: desc },
        { property: 'og:title', content: title },
        { property: 'og:description', content: desc },
        { property: 'og:type', content: 'article' },
      ],
      links: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Archivo+Black&family=Archivo:wght@400;500;600;700;800&display=swap',
        },
      ],
    }
  },
  notFoundComponent: ObjektNotFound,
  component: ObjektDetailPage,
})

function ObjektNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center" style={{ backgroundColor: DEEP, fontFamily: "'Archivo', sans-serif" }}>
      <div className="h-2 w-44" style={{ backgroundColor: ORANGE }} />
      <h1 className="mt-6" style={{ ...display, color: AMBER, fontSize: 'clamp(2rem, 6vw, 4rem)' }}>
        Objekt nicht gefunden.
      </h1>
      <p className="mt-4 max-w-md text-sm font-semibold text-white/60">
        Entweder gibt es diesen Eintrag nicht — oder das Haus wurde inzwischen saniert.
      </p>
      <Link
        to="/"
        hash="objekte"
        className="mt-8 rounded-full px-6 py-3 text-sm font-extrabold uppercase tracking-[0.15em] no-underline"
        style={{ backgroundColor: ORANGE, color: DEEP }}
      >
        Alle Objekte
      </Link>
    </div>
  )
}

function ObjektDetailPage() {
  const { objekt: o, bezirkStats } = Route.useLoaderData()

  const chip = statusChip(o.status)
  const meta = statusMeta(o.status)
  const quellen = parseQuellen(o)

  return (
    <div className="min-h-screen" style={{ fontFamily: "'Archivo', 'Helvetica Neue', sans-serif", backgroundColor: PAPER }}>

      {/* Nav */}
      <nav className="sticky top-0 z-[2000] border-b border-black/5" style={{ backgroundColor: PAPER }}>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link to="/" className="flex items-center no-underline" title="Zur Startseite">
            <SitLogo height={32} />
          </Link>
          <Link
            to="/"
            hash="objekte"
            className="rounded-full px-5 py-2 text-[13px] font-extrabold uppercase tracking-[0.1em] text-white no-underline transition-transform hover:scale-105"
            style={{ backgroundColor: RUST }}
          >
            Alle Objekte
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <header className="px-5 py-16 sm:px-8" style={{ backgroundColor: DEEP }}>
        <div className="mx-auto max-w-5xl">
          <div className="h-2 w-44" style={{ backgroundColor: ORANGE }} />
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="px-3 py-1.5 text-xs font-black tracking-[0.15em]" style={{ backgroundColor: chip.bg, color: chip.fg }}>
              {chip.label}
            </span>
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-white/50">
              {o.bezirk}
              {o.adresse ? ` · ${o.adresse}` : ''}
            </span>
          </div>
          <h1 className="mt-5 max-w-3xl" style={{ ...display, color: AMBER, fontSize: 'clamp(1.8rem, 5vw, 3.4rem)', lineHeight: 1.05 }}>
            {o.titel}
          </h1>
          {o.wohneinheiten ? (
            <div className="mt-8">
              <div className="tabular-nums text-white" style={{ ...display, fontSize: 'clamp(2.5rem, 8vw, 5rem)', lineHeight: 1 }}>
                {fmt(o.wohneinheiten)}
              </div>
              <div className="mt-2 text-xs font-extrabold uppercase tracking-[0.3em] text-white/50">
                {o.wohneinheiten === 1 ? 'Wohneinheit betroffen' : 'Wohnungen betroffen'} — laut Quellenlage
              </div>
            </div>
          ) : o.wohneinheiten === 0 ? (
            <p className="mt-8 text-xs font-extrabold uppercase tracking-[0.3em] text-white/40">
              nach Quellenlage keine Wohnnutzung
            </p>
          ) : (
            <p className="mt-8 text-xs font-extrabold uppercase tracking-[0.3em] text-white/40">
              Zahl der Wohneinheiten nicht öffentlich belegt
            </p>
          )}
          {o.leerstandSeit && (
            <p className="mt-4 text-sm font-bold text-white/60">
              Leerstand seit: <span className="text-white">{o.leerstandSeit}</span>
            </p>
          )}
        </div>
      </header>

      {/* Inhalt */}
      <main className="mx-auto max-w-5xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-3">
          {/* Linke Spalte */}
          <div className="space-y-12 lg:col-span-2">
            {o.beschreibung && (
              <section>
                <h2 style={{ ...display, color: DEEP, fontSize: '1.5rem' }}>Worum es geht.</h2>
                <p className="mt-4 text-base font-medium leading-relaxed text-black/80">{o.beschreibung}</p>
              </section>
            )}

            {o.massnahmen && (
              <section>
                <h2 style={{ ...display, color: DEEP, fontSize: '1.5rem' }}>Was das Bezirksamt tut.</h2>
                <p className="mt-4 border-l-4 pl-4 text-base font-medium leading-relaxed text-black/80" style={{ borderColor: RUST }}>
                  {o.massnahmen}
                </p>
              </section>
            )}

            <section>
              <h2 style={{ ...display, color: DEEP, fontSize: '1.5rem' }}>Quellen & Belege.</h2>
              <p className="mt-3 text-sm font-medium leading-relaxed text-black/60">
                Alle Angaben stammen aus öffentlich zugänglichen Quellen — Presse,
                BVV-Drucksachen und Rechercheprojekten. Alles nachlesbar.
              </p>
              <div className="mt-5 flex flex-col items-start gap-3">
                {quellen.map((q, i) => (
                  <a
                    key={i}
                    href={q.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border-b-2 pb-0.5 text-sm font-bold text-black no-underline hover:opacity-70"
                    style={{ borderColor: ORANGE }}
                  >
                    {q.titel} ↗
                  </a>
                ))}
                {quellen.length === 0 && (
                  <p className="text-sm font-semibold text-black/40">
                    Für dieses Objekt sind noch keine Links hinterlegt.
                  </p>
                )}
              </div>

              {/* Konfidenz-Hinweis */}
              <div className="mt-8 border-l-4 p-5" style={{ borderColor: ORANGE, backgroundColor: '#FBEFE3' }}>
                <h3 className="text-xs font-black uppercase tracking-[0.2em]" style={{ color: RUST }}>
                  Verlässlichkeit dieser Angaben
                </h3>
                <p className="mt-2 text-sm font-medium leading-relaxed text-black/70">
                  Die Recherche stützt sich ausschließlich auf die oben verlinkten
                  Quellen. Eigentümer-Angaben werden nur übernommen, wenn sie dort
                  öffentlich benannt sind.
                </p>
                <p className="mt-3 text-sm font-medium leading-relaxed text-black/70">
                  Zur Einordnung: Dieser Tracker dokumentiert belegte Einzelfälle — er ist
                  keine Hochrechnung auf den Berliner Wohnungsmarkt. Der Zensus-Leerstand
                  liegt in Berlin mit 1,97&nbsp;% unter der als gesund geltenden
                  Fluktuationsreserve von 2–3&nbsp;%; für die Wohnungsknappheit ist der
                  fehlende Neubau der entscheidende Faktor.{' '}
                  <Link to="/" hash="einordnung" className="font-bold underline" style={{ color: RUST }}>
                    Mehr in der Einordnung
                  </Link>
                  .
                </p>
                <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.15em] text-black/40">
                  Konfidenz: {o.konfidenz || 'nicht eingestuft'}
                  {o.verifiziert ? ' · unabhängig gegengeprüft' : ''}
                </p>
              </div>
            </section>
          </div>

          {/* Rechte Spalte */}
          <aside className="space-y-5">
            <div className="p-6" style={{ backgroundColor: ANTHRA }}>
              <h3 className="text-xs font-extrabold uppercase tracking-[0.25em] text-white/50">Eckdaten</h3>
              <dl className="mt-4 space-y-4">
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.15em] text-white/40">Status</dt>
                  <dd className="mt-1 flex items-center gap-2 text-sm font-bold text-white">
                    <span className="h-3 w-3 rounded-full ring-2 ring-white/20" style={{ backgroundColor: meta.color }} />
                    {meta.label}
                  </dd>
                </div>
                {o.adresse && (
                  <div>
                    <dt className="text-[11px] font-bold uppercase tracking-[0.15em] text-white/40">Adresse</dt>
                    <dd className="mt-0.5 text-sm font-bold text-white">{o.adresse}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.15em] text-white/40">Bezirk</dt>
                  <dd className="mt-0.5 text-sm font-bold text-white">{o.bezirk}</dd>
                </div>
                {o.eigentuemer && (
                  <div>
                    <dt className="text-[11px] font-bold uppercase tracking-[0.15em] text-white/40">
                      Eigentümer (laut Quellen)
                    </dt>
                    <dd className="mt-0.5 text-sm font-bold text-white">{o.eigentuemer}</dd>
                  </div>
                )}
                {o.leerstandSeit && (
                  <div>
                    <dt className="text-[11px] font-bold uppercase tracking-[0.15em] text-white/40">Leerstand seit</dt>
                    <dd className="mt-0.5 text-sm font-bold text-white">{o.leerstandSeit}</dd>
                  </div>
                )}
                {o.wohneinheiten != null && (
                  <div>
                    <dt className="text-[11px] font-bold uppercase tracking-[0.15em] text-white/40">Wohneinheiten</dt>
                    <dd className="mt-0.5 text-sm font-bold tabular-nums text-white">{fmt(o.wohneinheiten)}</dd>
                  </div>
                )}
              </dl>
            </div>

            {bezirkStats.length > 0 && (
              <div className="p-6" style={{ backgroundColor: DEEP }}>
                <h3 className="text-xs font-extrabold uppercase tracking-[0.25em] text-white/50">
                  Leerstand im Bezirk
                </h3>
                <dl className="mt-4 space-y-4">
                  {bezirkStats.map((s) => (
                    <div key={s.id}>
                      <dt className="text-[11px] font-bold uppercase tracking-[0.15em] text-white/40">
                        {kennzahlLabel(s.kennzahl)} ({s.jahr})
                      </dt>
                      <dd className="mt-0.5 text-sm font-bold tabular-nums" style={{ color: AMBER }}>
                        {fmt(s.wert)}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4 text-[10px] font-semibold leading-relaxed text-white/30">
                  Amtliche Zahlen aus den Berichten zum Zweckentfremdungsverbot bzw. Zensus.
                </p>
              </div>
            )}
          </aside>
        </div>

        {/* Karte */}
        <section className="mt-14">
          <h2 style={{ ...display, color: DEEP, fontSize: '1.5rem' }}>Wo es steht.</h2>
          {o.coordsGeschaetzt && (
            <p className="mt-2 text-xs font-bold uppercase tracking-[0.15em]" style={{ color: RUST }}>
              Ungefähre Lage — für dieses Objekt liegen keine exakten Koordinaten vor.
            </p>
          )}
          <div className="mt-5 border-2 p-2" style={{ borderColor: DEEP, backgroundColor: '#fff' }}>
            <ObjektMap lat={o.lat} lng={o.lng} titel={o.titel} color={meta.color} geschaetzt={o.coordsGeschaetzt} />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="px-5 py-14 text-center sm:px-8" style={{ backgroundColor: DEEP }}>
        <p className="text-sm font-semibold text-white/50">
          Ein Fall von vielen. Der ganze Überblick:
        </p>
        <Link
          to="/"
          hash="objekte"
          className="mt-5 inline-block rounded-full px-8 py-3 text-sm font-extrabold uppercase tracking-[0.15em] no-underline transition-transform hover:scale-105"
          style={{ backgroundColor: ORANGE, color: DEEP }}
        >
          Zurück zur Objektwand
        </Link>
        <p className="mt-8 text-xs font-semibold text-white/30">
          Permalink: /objekt/{objektSlug(o)}
        </p>
      </footer>
    </div>
  )
}
