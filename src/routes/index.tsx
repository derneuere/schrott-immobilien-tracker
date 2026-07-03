import { Link, createFileRoute } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { getObjekte } from '../server/objekte'
import { getStats } from '../server/stats'
import { STATUS_META, STATUS_ORDER, statusMeta, type ObjektStatus } from '../lib/status'
import {
  aktiveObjekte,
  bezirkRanking,
  fmt,
  kennzahlNachBezirk,
  objektSlug,
  statusBreakdown,
  statWert,
  totalUnits,
} from '../lib/design-data'
import { AMBER, ANTHRA, DEEP, ORANGE, PAPER, RUST, display, statusChip } from '../lib/campaign'
import BerlinSvgMap from '../components/BerlinSvgMap'
import SitLogo from '../components/SitLogo'

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: 'Schrott-Immobilien-Tracker Berlin — Wo Häuser verrotten, fehlt Wohnraum.' },
      {
        name: 'description',
        content:
          'Geister-Häuser, Ruinen und Spekulationsleerstand in Berlin: dokumentierte Schrott-Immobilien mit Quellen, Karte und amtlichen Leerstandszahlen.',
      },
    ],
    links: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Archivo+Black&family=Archivo:wght@400;500;600;700;800&display=swap',
      },
    ],
  }),
  loader: async () => {
    const [objekte, stats] = await Promise.all([getObjekte(), getStats()])
    return { objekte, stats }
  },
  component: KampagnePage,
})

function CountUp({ target }: { target: number }) {
  const [val, setVal] = useState(target)
  useEffect(() => {
    let raf = 0
    let start: number | null = null
    const duration = 2000
    const step = (t: number) => {
      if (start === null) start = t
      const p = Math.min(1, (t - start) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setVal(Math.round(target * eased))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target])
  return <>{fmt(val)}</>
}

function KampagnePage() {
  const { objekte, stats } = Route.useLoaderData()

  const aktive = useMemo(() => aktiveObjekte(objekte), [objekte])
  const betroffeneWE = totalUnits(aktive)
  const byStatus = useMemo(() => statusBreakdown(objekte), [objekte])
  const ranking = useMemo(() => bezirkRanking(objekte).slice(0, 8), [objekte])
  const maxRank = ranking[0]?.count || 1

  // Amtliche Kennzahlen
  const zensusLeer = statWert(stats, 'leerstehende_wohnungen_zensus', 'Berlin', 2022)
  const zensusQuote = statWert(stats, 'leerstandsquote_wohnungen_zensus_prozent', 'Berlin', 2022)
  const zensusQuoteDe = statWert(stats, 'leerstandsquote_wohnungen_zensus_prozent', 'Deutschland', 2022)
  const zensus12plus = statWert(stats, 'anteil_leerstand_12plus_monate_prozent', 'Berlin', 2022)
  const ermittelt = useMemo(() => kennzahlNachBezirk(stats, 'leerstehende_wohnungen_ermittelt'), [stats])
  const zugefuehrt = useMemo(
    () => kennzahlNachBezirk(stats, 'wohnungen_wieder_wohnungsmarkt_zugefuehrt'),
    [stats],
  )

  // Ticker: die Objekte selbst
  const tickerTitel = useMemo(() => aktive.map((o) => o.titel).slice(0, 18), [aktive])

  // Objektwand mit Status-Filter
  const wall = useMemo(
    () => [...objekte].sort((a, b) => (b.wohneinheiten || 0) - (a.wohneinheiten || 0)),
    [objekte],
  )
  const [activeStatus, setActiveStatus] = useState<Set<ObjektStatus>>(() => new Set(STATUS_ORDER))
  const statusCounts = useMemo(() => {
    const map = new Map<string, number>()
    objekte.forEach((o) => map.set(o.status, (map.get(o.status) || 0) + 1))
    return map
  }, [objekte])
  const filteredWall = useMemo(
    () => wall.filter((o) => activeStatus.has(o.status as ObjektStatus)),
    [wall, activeStatus],
  )
  const toggleStatus = (s: ObjektStatus) =>
    setActiveStatus((prev) => {
      const next = new Set(prev)
      if (next.has(s)) next.delete(s)
      else next.add(s)
      return next
    })
  const allActive = activeStatus.size === STATUS_ORDER.length

  return (
    <div className="min-h-screen" style={{ fontFamily: "'Archivo', 'Helvetica Neue', sans-serif", backgroundColor: PAPER }}>

      {/* Sticky nav */}
      <nav className="sticky top-0 z-[2000] border-b border-black/5" style={{ backgroundColor: PAPER }}>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <a href="#top" className="flex items-center no-underline" title="Schrott-Immobilien-Tracker Berlin">
            <SitLogo />
          </a>
          <div className="flex items-center gap-6">
            <div className="hidden gap-6 text-[13px] font-bold uppercase tracking-[0.12em] text-black sm:flex">
              <a href="#lage" className="no-underline hover:text-[#E8590C]">Lage</a>
              <a href="#bezirke" className="no-underline hover:text-[#E8590C]">Bezirke</a>
              <a href="#karte" className="no-underline hover:text-[#E8590C]">Karte</a>
              <a href="#objekte" className="no-underline hover:text-[#E8590C]">Objekte</a>
              <a href="#zahlen" className="no-underline hover:text-[#E8590C]">Amtliche Zahlen</a>
            </div>
            <a
              href="#mitmachen"
              className="rounded-full px-5 py-2 text-[13px] font-extrabold uppercase tracking-[0.1em] text-white no-underline transition-transform hover:scale-105"
              style={{ backgroundColor: RUST }}
            >
              Hinsehen
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <header
        id="top"
        className="relative flex min-h-[88vh] flex-col justify-center overflow-hidden px-5 sm:px-8"
        style={{
          background: `linear-gradient(180deg, ${DEEP} 0%, ${ANTHRA} 42%, #4A2A18 68%, #7A3A15 84%, ${RUST} 100%)`,
        }}
      >
        <div className="mx-auto w-full max-w-6xl">
          <div className="h-2 w-44 sm:w-64" style={{ backgroundColor: ORANGE }} />
          <h1
            className="mt-6 max-w-4xl"
            style={{
              ...display,
              color: AMBER,
              fontSize: 'clamp(2.6rem, 8.5vw, 6.5rem)',
              lineHeight: 0.98,
              letterSpacing: '-0.01em',
            }}
          >
            Wo Häuser verrotten, fehlt Wohnraum.
          </h1>
          <p className="mt-8 max-w-xl text-lg font-bold leading-snug text-white sm:text-2xl">
            {fmt(aktive.length)} Schrott-Immobilien und Geister-Häuser in Berlin, dokumentiert mit Quellen.
            <br />
            Dieser Tracker zeigt, wo Wohnraum verfällt — und was die Ämter dagegen tun.
          </p>
        </div>
        <a
          href="#lage"
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-3xl font-black no-underline"
          style={{ color: DEEP }}
          aria-label="Zur Lage"
        >
          ↓
        </a>
      </header>

      {/* Lage / Kernzahlen */}
      <section id="lage" className="px-5 py-20 text-center sm:px-8" style={{ backgroundColor: ANTHRA }}>
        <p className="text-[13px] font-extrabold uppercase tracking-[0.35em] text-white">
          Dokumentierte Problem-Immobilien
        </p>
        <div
          className="mt-4 tabular-nums"
          style={{ ...display, color: AMBER, fontSize: 'clamp(3.5rem, 14vw, 10rem)', lineHeight: 1 }}
        >
          <CountUp target={aktive.length} />
        </div>
        <p className="mx-auto mt-4 max-w-md text-sm font-semibold text-white/60">
          ungelöste Fälle — dazu {fmt(objekte.length - aktive.length)} inzwischen sanierte oder gelöste.
          Mindestens {fmt(betroffeneWE)} Wohnungen sind in den ungelösten Fällen betroffen.
        </p>

        <div className="mx-auto mt-14 grid max-w-5xl gap-4 sm:grid-cols-3">
          {byStatus.map((s) => {
            const meta = STATUS_META[s.status]
            return (
              <div key={s.status} className="px-6 py-7" style={{ backgroundColor: meta.color, color: meta.fg }}>
                <div style={{ ...display, fontSize: 'clamp(2.2rem, 5vw, 3.2rem)', lineHeight: 1 }}>{s.count}×</div>
                <div className="mt-2 text-sm font-extrabold uppercase tracking-[0.15em]">{meta.label}</div>
                <div className="mt-1 text-xs font-bold opacity-70">
                  {s.units > 0 ? `${fmt(s.units)} Wohnungen belegt` : 'Wohnungszahl nicht überall belegt'}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Ticker */}
      <div className="overflow-hidden py-4" style={{ backgroundColor: ORANGE }}>
        <div className="kampagne-marquee flex w-max items-center gap-10 whitespace-nowrap">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center gap-6" aria-hidden={copy === 1}>
              <span className="text-xl uppercase" style={{ ...display, color: DEEP }}>+++</span>
              <span className="text-xl uppercase" style={{ ...display, color: DEEP }}>Verfällt gerade:</span>
              {tickerTitel.map((name) => (
                <span key={`${copy}-${name}`} className="flex items-center gap-6">
                  <span className="text-xl uppercase" style={{ ...display, color: DEEP }}>+++</span>
                  <span className="text-xl uppercase" style={{ ...display, color: '#fff' }}>{name}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Bezirks-Ranking */}
      <section id="bezirke" className="px-5 py-20 sm:px-8" style={{ backgroundColor: PAPER }}>
        <div className="mx-auto max-w-6xl">
          <div className="h-2 w-44" style={{ backgroundColor: RUST }} />
          <h2 className="mt-5" style={{ ...display, color: DEEP, fontSize: 'clamp(2.2rem, 6vw, 4.2rem)', lineHeight: 1 }}>
            Die Bezirks-Bilanz.
          </h2>
          <p className="mt-4 max-w-xl text-base font-semibold text-black/70">
            In welchen Bezirken die dokumentierten Schrott-Immobilien stehen — gezählt
            werden nur ungelöste Fälle, sortiert nach Anzahl.
          </p>

          <div className="mt-12">
            {ranking.map((r, i) => (
              <div key={r.bezirk} className="border-t-4 py-6" style={{ borderColor: DEEP }}>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <span className="w-10 shrink-0 text-black/30" style={{ ...display, fontSize: '1.6rem' }}>{i + 1}</span>
                  <span
                    className="w-56 shrink-0 sm:w-72"
                    style={{ ...display, color: DEEP, fontSize: 'clamp(1.2rem, 3vw, 1.9rem)' }}
                  >
                    {r.bezirk}
                  </span>
                  <div className="h-9 min-w-[2rem] flex-1">
                    <div
                      className="flex h-9 items-center"
                      style={{
                        width: `${Math.max(4, (r.count / maxRank) * 100)}%`,
                        backgroundColor: RUST,
                      }}
                    />
                  </div>
                  <div className="text-right">
                    <span className="px-3 py-1 tabular-nums" style={{ ...display, backgroundColor: DEEP, color: AMBER, fontSize: '1.4rem' }}>
                      {r.count} {r.count === 1 ? 'Objekt' : 'Objekte'}
                    </span>
                    <div className="mt-1 text-[11px] font-extrabold uppercase tracking-[0.2em] text-black/40">
                      {r.units > 0 ? `${fmt(r.units)} Wohnungen belegt` : 'WE nicht belegt'}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <div className="border-t-4" style={{ borderColor: DEEP }} />
          </div>
          <p className="mt-4 text-xs font-semibold text-black/40">
            Kein vollständiges Lagebild — der Tracker dokumentiert öffentlich belegte Fälle, keine amtliche Statistik.
          </p>
        </div>
      </section>

      {/* Karte */}
      <section id="karte" className="px-5 py-20 sm:px-8" style={{ backgroundColor: ANTHRA }}>
        <div className="mx-auto max-w-6xl">
          <div className="h-2 w-44" style={{ backgroundColor: ORANGE }} />
          <h2 className="mt-5 text-white" style={{ ...display, fontSize: 'clamp(2.2rem, 6vw, 4.2rem)', lineHeight: 1 }}>
            Verfall hat Adressen.
          </h2>
          <p className="mt-4 max-w-xl text-base font-semibold text-white/70">
            Alle {fmt(objekte.length)} Objekte — jeder Punkt ein Haus, Klick öffnet die Details.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
            {STATUS_ORDER.map((s) => (
              <span key={s} className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.15em] text-white/60">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STATUS_META[s].color }} />
                {STATUS_META[s].kurz}
              </span>
            ))}
          </div>
          <div className="mx-auto mt-8 max-w-4xl">
            <BerlinSvgMap
              punkte={objekte.map((o) => {
                const meta = statusMeta(o.status)
                return {
                  id: o.id,
                  lat: o.lat,
                  lng: o.lng,
                  title: o.titel,
                  sub: `${meta.label.toUpperCase()}${o.wohneinheiten ? ` · ${fmt(o.wohneinheiten)} WE` : ''}${o.coordsGeschaetzt ? ' · Lage ungefähr' : ''}`,
                  href: `/objekt/${objektSlug(o)}`,
                  color: meta.color,
                }
              })}
            />
          </div>
        </div>
      </section>

      {/* Objektwand */}
      <section id="objekte" className="px-5 py-20 sm:px-8" style={{ backgroundColor: DEEP }}>
        <div className="mx-auto max-w-6xl">
          <div className="h-2 w-44" style={{ backgroundColor: ORANGE }} />
          <h2 className="mt-5 text-white" style={{ ...display, fontSize: 'clamp(2.2rem, 6vw, 4.2rem)', lineHeight: 1 }}>
            {fmt(objekte.length)} Objekte.<br />
            <span style={{ color: AMBER }}>Jedes mit Quellen.</span>
          </h2>

          {/* Status-Filter */}
          <p className="mt-8 text-[11px] font-extrabold uppercase tracking-[0.3em] text-white/40">
            Nach Status filtern
          </p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {STATUS_ORDER.map((s) => {
              const meta = STATUS_META[s]
              const n = statusCounts.get(s) || 0
              const on = activeStatus.has(s)
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleStatus(s)}
                  aria-pressed={on}
                  className="flex items-center gap-2 rounded-full border-2 px-4 py-2 text-[12px] font-extrabold uppercase tracking-[0.08em] transition-all"
                  style={{
                    backgroundColor: on ? meta.color : 'transparent',
                    borderColor: on ? meta.color : 'rgba(255,255,255,0.18)',
                    color: on ? meta.fg : 'rgba(255,255,255,0.55)',
                  }}
                >
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: on ? '#fff' : meta.color }} />
                  {meta.kurz}
                  <span className="tabular-nums opacity-70">{n}</span>
                </button>
              )
            })}
          </div>
          <div className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="text-sm font-bold text-white">
              Zeigt <span className="tabular-nums" style={{ color: AMBER }}>{fmt(filteredWall.length)}</span> von{' '}
              {fmt(objekte.length)} Objekten
            </span>
            {!allActive && (
              <button
                type="button"
                onClick={() => setActiveStatus(new Set(STATUS_ORDER))}
                className="text-[12px] font-extrabold uppercase tracking-[0.1em] text-white/50 underline underline-offset-2 hover:text-white"
              >
                Alle anzeigen
              </button>
            )}
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredWall.map((o) => {
              const chip = statusChip(o.status)
              return (
                <Link
                  key={o.id}
                  to="/objekt/$slug"
                  params={{ slug: objektSlug(o) }}
                  className="group flex flex-col border-2 border-white/10 bg-[#1E2024] p-6 no-underline transition-transform duration-150 hover:-rotate-1 hover:scale-[1.02]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 text-[11px] font-black tracking-[0.15em]" style={{ backgroundColor: chip.bg, color: chip.fg }}>
                      {chip.label}
                    </span>
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-white/40">
                      {o.bezirk}
                    </span>
                  </div>
                  <h3 className="mt-4 leading-tight" style={{ ...display, color: AMBER, fontSize: '1.05rem' }}>
                    {o.titel}
                  </h3>
                  {o.leerstandSeit && (
                    <p className="mt-2 line-clamp-2 text-[11px] font-bold uppercase tracking-[0.08em] text-white/40">
                      Leer seit: {o.leerstandSeit}
                    </p>
                  )}
                  <div className="mt-auto flex items-end justify-between pt-6">
                    {o.wohneinheiten ? (
                      <div>
                        <div className="tabular-nums text-white" style={{ ...display, fontSize: '2rem', lineHeight: 1 }}>
                          {fmt(o.wohneinheiten)}
                        </div>
                        <div className="mt-1 text-[10px] font-extrabold uppercase tracking-[0.25em] text-white/40">
                          {o.wohneinheiten === 1 ? 'Wohneinheit' : 'Wohnungen'}
                        </div>
                      </div>
                    ) : o.wohneinheiten === 0 ? (
                      <div className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-white/30">Keine Wohnnutzung</div>
                    ) : (
                      <div className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-white/30">WE nicht belegt</div>
                    )}
                    <span
                      className="text-2xl font-black transition-transform group-hover:translate-x-1"
                      style={{ color: ORANGE }}
                      aria-hidden
                    >
                      →
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>

          {filteredWall.length === 0 && (
            <p className="mt-10 text-center text-sm font-semibold text-white/50">
              Keine Objekte in dieser Auswahl — mindestens einen Status aktivieren.
            </p>
          )}
        </div>
      </section>

      {/* Amtliche Zahlen */}
      <section id="zahlen" className="px-5 py-20 sm:px-8" style={{ backgroundColor: PAPER }}>
        <div className="mx-auto max-w-6xl">
          <div className="h-2 w-44" style={{ backgroundColor: RUST }} />
          <h2 className="mt-5" style={{ ...display, color: DEEP, fontSize: 'clamp(2.2rem, 6vw, 4.2rem)', lineHeight: 1 }}>
            Was die Ämter zählen.
          </h2>
          <p className="mt-4 max-w-2xl text-base font-semibold text-black/70">
            Die dokumentierten Fälle sind nur die sichtbare Spitze — der Zensus 2022 und
            die Berichte zum Zweckentfremdungsverbot zeigen das Ausmaß des Leerstands.
          </p>

          {/* Zensus-Kacheln */}
          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {zensusLeer != null && (
              <div className="px-6 py-8" style={{ backgroundColor: DEEP }}>
                <div className="tabular-nums" style={{ ...display, color: AMBER, fontSize: 'clamp(2.2rem, 5vw, 3.2rem)', lineHeight: 1 }}>
                  {fmt(zensusLeer)}
                </div>
                <div className="mt-2 text-sm font-extrabold uppercase tracking-[0.15em] text-white">Leerstehende Wohnungen</div>
                <div className="mt-1 text-xs font-bold text-white/50">in Berlin laut Zensus 2022</div>
              </div>
            )}
            {zensusQuote != null && (
              <div className="px-6 py-8" style={{ backgroundColor: RUST }}>
                <div className="tabular-nums text-white" style={{ ...display, fontSize: 'clamp(2.2rem, 5vw, 3.2rem)', lineHeight: 1 }}>
                  {String(zensusQuote).replace('.', ',')}%
                </div>
                <div className="mt-2 text-sm font-extrabold uppercase tracking-[0.15em] text-white">Leerstandsquote Berlin</div>
                <div className="mt-1 text-xs font-bold text-white/60">
                  {zensusQuoteDe != null ? `bundesweit: ${String(zensusQuoteDe).replace('.', ',')}%` : 'Zensus 2022'}
                </div>
              </div>
            )}
            {zensus12plus != null && (
              <div className="px-6 py-8" style={{ backgroundColor: ORANGE }}>
                <div className="tabular-nums" style={{ ...display, color: DEEP, fontSize: 'clamp(2.2rem, 5vw, 3.2rem)', lineHeight: 1 }}>
                  {fmt(zensus12plus)}%
                </div>
                <div className="mt-2 text-sm font-extrabold uppercase tracking-[0.15em]" style={{ color: DEEP }}>
                  länger als 12 Monate leer
                </div>
                <div className="mt-1 text-xs font-bold" style={{ color: 'rgba(20,21,24,0.6)' }}>
                  Anteil am Berliner Leerstand, Zensus 2022
                </div>
              </div>
            )}
          </div>

          {/* Bezirks-Charts aus den Zweckentfremdungsberichten */}
          <div className="mt-14 grid gap-10 lg:grid-cols-2">
            <KennzahlChart
              titel="Amtlich ermittelte leerstehende Wohnungen"
              hinweis="Verfahren nach dem Zweckentfremdungsverbot — nur Bezirke mit veröffentlichten Zahlen."
              serien={ermittelt}
            />
            <KennzahlChart
              titel="Wieder dem Wohnungsmarkt zugeführt"
              hinweis="Wohnungen, die nach Verfahren der Bezirksämter wieder bewohnt werden."
              serien={zugefuehrt}
            />
          </div>
          <p className="mt-6 max-w-2xl text-xs font-semibold text-black/40">
            Quellen: Zensus 2022 (Statistisches Bundesamt / Amt für Statistik Berlin-Brandenburg)
            und Berichte der Bezirksämter zum Zweckentfremdungsverbot. Nicht alle Bezirke
            veröffentlichen vergleichbare Zahlen. Alle Werte mit Quellenangabe in der Datenbank.
          </p>
        </div>
      </section>

      {/* Footer / Mitmachen */}
      <footer
        id="mitmachen"
        className="px-5 py-24 text-center sm:px-8"
        style={{ background: `linear-gradient(180deg, ${DEEP} 0%, ${ANTHRA} 60%, #2E1B10 100%)` }}
      >
        <div className="mx-auto h-2 w-44" style={{ backgroundColor: ORANGE }} />
        <h2 className="mx-auto mt-6 max-w-3xl" style={{ ...display, color: AMBER, fontSize: 'clamp(2rem, 6vw, 4rem)', lineHeight: 1.02 }}>
          Leerstand verschwindet nicht durch Wegsehen.
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-sm font-semibold leading-relaxed text-white/60">
          Dieses Projekt dokumentiert verwahrloste Häuser, Ruinen und spekulativen
          Leerstand in Berlin — Fall für Fall, mit öffentlich zugänglichen Quellen.
          Es ist ein journalistisches Rechercheprojekt, keine amtliche Statistik.
        </p>

        {/* Transparenz & Methodik */}
        <div className="mx-auto mt-12 grid max-w-4xl gap-6 text-left sm:grid-cols-3">
          <div className="border-t-2 pt-4" style={{ borderColor: ORANGE }}>
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-white/70">Nur Belegtes</h3>
            <p className="mt-2 text-xs font-semibold leading-relaxed text-white/50">
              Jedes Objekt stützt sich auf Presseberichte, BVV-Drucksachen oder
              Projekte wie „Wem gehört Berlin" — alle Quellen sind auf der
              Objektseite verlinkt.
            </p>
          </div>
          <div className="border-t-2 pt-4" style={{ borderColor: ORANGE }}>
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-white/70">Eigentümer-Angaben</h3>
            <p className="mt-2 text-xs font-semibold leading-relaxed text-white/50">
              Eigentümer werden nur genannt, wenn sie in den verlinkten Quellen
              öffentlich benannt sind. Jede Angabe trägt eine Konfidenz-Einstufung
              (hoch/mittel).
            </p>
          </div>
          <div className="border-t-2 pt-4" style={{ borderColor: ORANGE }}>
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-white/70">Hinweise willkommen</h3>
            <p className="mt-2 text-xs font-semibold leading-relaxed text-white/50">
              Sie kennen ein Geisterhaus in Ihrem Kiez? Prüfen Sie, ob es schon
              dokumentiert ist — Korrekturen und neue Fälle mit Quellen helfen dem
              Projekt am meisten.
            </p>
          </div>
        </div>

        <p className="mx-auto mt-12 max-w-md text-xs font-semibold text-white/30">
          Schrott-Immobilien-Tracker Berlin — Stand der Recherche: Juli 2026.
        </p>
      </footer>

      <style>{`
        @keyframes kampagne-marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .kampagne-marquee { animation: kampagne-marquee 40s linear infinite; }
        html { scroll-behavior: smooth; }
      `}</style>
    </div>
  )
}

const JAHR_FARBEN: Record<number, string> = {
  2023: '#C9B49A',
  2024: ORANGE,
  2025: RUST,
}

function KennzahlChart({
  titel,
  hinweis,
  serien,
}: {
  titel: string
  hinweis: string
  serien: Array<{ bezirk: string; werte: Array<{ jahr: number; wert: number }> }>
}) {
  if (serien.length === 0) return null
  const max = Math.max(...serien.flatMap((s) => s.werte.map((w) => w.wert))) || 1
  const jahre = [...new Set(serien.flatMap((s) => s.werte.map((w) => w.jahr)))].sort()
  return (
    <div className="border-2 p-6" style={{ borderColor: DEEP, backgroundColor: '#fff' }}>
      <h3 style={{ ...display, color: DEEP, fontSize: '1.1rem' }}>{titel}</h3>
      <p className="mt-1 text-xs font-semibold text-black/50">{hinweis}</p>
      <div className="mt-6 space-y-5">
        {serien.map((s) => (
          <div key={s.bezirk}>
            <div className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-black/60">{s.bezirk}</div>
            <div className="mt-1.5 space-y-1">
              {s.werte.map((w) => (
                <div key={w.jahr} className="flex items-center gap-2">
                  <span className="w-9 shrink-0 text-[10px] font-extrabold tabular-nums text-black/40">{w.jahr}</span>
                  <div className="h-4 flex-1">
                    <div
                      className="h-4"
                      style={{
                        width: `${Math.max(1.5, (w.wert / max) * 100)}%`,
                        backgroundColor: JAHR_FARBEN[w.jahr] || RUST,
                      }}
                    />
                  </div>
                  <span className="w-14 shrink-0 text-right text-[11px] font-bold tabular-nums text-black/70">
                    {fmt(w.wert)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 flex gap-4 text-[10px] font-extrabold uppercase tracking-[0.15em] text-black/40">
        {jahre.map((j) => (
          <span key={j} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5" style={{ backgroundColor: JAHR_FARBEN[j] || RUST }} /> {j}
          </span>
        ))}
      </div>
    </div>
  )
}
