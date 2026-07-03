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
import { AMBER, ANTHRA, DEEP, ORANGE, PAPER, RUST, SAND, display, statusChip } from '../lib/campaign'
import { EINORDNUNG, EINORDNUNG_ZITATE } from '../lib/einordnung'
import BerlinSvgMap from '../components/BerlinSvgMap'
import SitLogo from '../components/SitLogo'

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: 'Schrott-Immobilien-Tracker Berlin — Echte Ärgernisse. Kein Ersatz für Neubau.' },
      {
        name: 'description',
        content:
          'Geisterhäuser und Schrott-Immobilien in Berlin, dokumentiert mit Quellen und Karte — plus Einordnung: Verfall ist ein echtes Ärgernis im Kiez, die Wohnungsnot löst aber nur Neubau.',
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
              <a href="#einordnung" className="no-underline hover:text-[#E8590C]">Einordnung</a>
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
            Echte Ärgernisse. Kein Ersatz für Neubau.
          </h1>
          <p className="mt-8 max-w-2xl text-lg font-bold leading-snug text-white sm:text-2xl">
            {fmt(aktive.length)} Schrott-Immobilien und Geister-Häuser in Berlin, dokumentiert mit Quellen.
            Jedes einzelne ein Ärgernis für seinen Kiez — Eigentum verpflichtet.
          </p>
          <p className="mt-4 max-w-2xl text-base font-semibold leading-snug text-white/70 sm:text-lg">
            Aber die Wohnungsnot lösen diese Häuser nicht: Dafür fehlt schlicht Neubau.
            Dieser Tracker zeigt beides — die Fälle und ihre <a href="#einordnung" className="underline decoration-2 underline-offset-4" style={{ color: AMBER }}>Einordnung</a>.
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

      {/* Einordnung */}
      <section id="einordnung" className="px-5 py-20 sm:px-8" style={{ backgroundColor: SAND }}>
        <div className="mx-auto max-w-6xl">
          <div className="h-2 w-44" style={{ backgroundColor: RUST }} />
          <h2 className="mt-5" style={{ ...display, color: DEEP, fontSize: 'clamp(2.2rem, 6vw, 4.2rem)', lineHeight: 1 }}>
            Einordnung: Wie groß ist<br />das Problem wirklich?
          </h2>
          <p className="mt-4 max-w-2xl text-base font-semibold text-black/70">
            Jedes Geisterhaus ist ein Ärgernis für seinen Kiez — und ein Fall für konsequentes
            Verwaltungshandeln. Für die gesamtstädtische Wohnungsknappheit spielt Leerstand
            aber nur eine kleine Rolle. Die Zahlen, jeweils mit Quelle.
          </p>

          {/* a) Zensus-Leerstand richtig lesen */}
          <div className="mt-12 border-2 bg-white p-6 sm:p-8" style={{ borderColor: DEEP }}>
            <h3 style={{ ...display, color: DEEP, fontSize: 'clamp(1.2rem, 3vw, 1.7rem)' }}>
              Zensus-Leerstand ≠ Geisterhäuser.
            </h3>
            <div className="mt-6 grid gap-10 lg:grid-cols-2">
              <div>
                <p className="text-sm font-semibold leading-relaxed text-black/70">
                  Der Zensus 2022 zählt <strong>jede</strong> am Stichtag leere Wohnung — auch die
                  zwischen zwei Mietverträgen und die auf der Baustelle. Berlins Quote von{' '}
                  <strong>{String(EINORDNUNG.zensusQuoteBerlin.wert).replace('.', ',')} %</strong> liegt
                  sogar <strong>unter</strong> der Fluktuationsreserve von 2–3 %, die als gesund für
                  einen funktionierenden Markt gilt — und ist einer der niedrigsten Werte bundesweit.
                  Eine niedrige Leerstandsquote ist ein Zeichen von Knappheit, nicht von Spekulation.
                </p>
                <div className="mt-6 space-y-3">
                  <QuoteBalken label="Berlin (Zensus 2022)" wert={EINORDNUNG.zensusQuoteBerlin.wert} max={EINORDNUNG.zensusQuoteBund.wert} color={RUST} />
                  <QuoteBalken label="Gesunde Fluktuationsreserve (BBSR)" wert={EINORDNUNG.fluktuationsreserveMax.wert} max={EINORDNUNG.zensusQuoteBund.wert} color="#C9B49A" anzeige="2–3 %" />
                  <QuoteBalken label="Deutschland (Zensus 2022)" wert={EINORDNUNG.zensusQuoteBund.wert} max={EINORDNUNG.zensusQuoteBund.wert} color={ANTHRA} />
                </div>
              </div>
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-black/50">
                  Woraus die {fmt(EINORDNUNG.zensusLeerBerlin.wert)} leeren Wohnungen bestehen
                </p>
                <div className="mt-3 flex h-12 w-full overflow-hidden">
                  <div className="flex items-center justify-center" style={{ width: '41%', backgroundColor: '#C9B49A' }}>
                    <span className="text-xs font-black" style={{ color: DEEP }}>41 %</span>
                  </div>
                  <div className="flex items-center justify-center" style={{ width: '30%', backgroundColor: ORANGE }}>
                    <span className="text-xs font-black text-white">30 %</span>
                  </div>
                  <div className="flex items-center justify-center" style={{ width: '29%', backgroundColor: RUST }}>
                    <span className="text-xs font-black text-white">29 %</span>
                  </div>
                </div>
                <div className="mt-3 space-y-1.5 text-xs font-bold text-black/70">
                  <p className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 shrink-0" style={{ backgroundColor: '#C9B49A' }} />
                    unter 3 Monate leer — normale Fluktuation beim Mieterwechsel
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 shrink-0" style={{ backgroundColor: ORANGE }} />
                    3–12 Monate leer — u.&nbsp;a. Sanierung und Verkauf
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 shrink-0" style={{ backgroundColor: RUST }} />
                    über 12 Monate leer — bundesweit sind es über 50 %
                  </p>
                </div>
                <p className="mt-4 text-sm font-semibold leading-relaxed text-black/70">
                  Nur hinter dem kleinsten Segment können Geisterhäuser stecken — bundesweit
                  entfällt zudem rund ein Viertel des Leerstands auf laufende oder geplante
                  Baumaßnahmen. Marktanalysen beziffern den tatsächlich{' '}
                  <em>marktaktiven</em> Leerstand in Berlin auf nur{' '}
                  <strong>0,3–1,1 %</strong>.
                </p>
              </div>
            </div>
            <p className="mt-6 text-[11px] font-semibold text-black/40">
              Quellen:{' '}
              <a href={EINORDNUNG.zensusQuoteBerlin.quelleUrl} target="_blank" rel="noopener noreferrer" className="underline">Zensus 2022 (Destatis)</a>
              {' · '}
              <a href={EINORDNUNG.fluktuationsreserveMax.quelleUrl} target="_blank" rel="noopener noreferrer" className="underline">BBSR-Fluktuationsreserve</a>
              {' · '}
              <a href={EINORDNUNG.anteilBaumassnahmen.quelleUrl} target="_blank" rel="noopener noreferrer" className="underline">Leerstandsgründe (Zensus)</a>
              {' · '}
              <a href={EINORDNUNG.marktaktivBerlinCbre.quelleUrl} target="_blank" rel="noopener noreferrer" className="underline">CBRE/Berlin Hyp</a>
              {' · '}
              <a href={EINORDNUNG.marktaktivBerlinEmpirica.quelleUrl} target="_blank" rel="noopener noreferrer" className="underline">empirica/Tagesspiegel</a>
            </p>
          </div>

          {/* b) Größenvergleich */}
          <div className="mt-8 border-2 bg-white p-6 sm:p-8" style={{ borderColor: DEEP }}>
            <h3 style={{ ...display, color: DEEP, fontSize: 'clamp(1.2rem, 3vw, 1.7rem)' }}>
              Der Maßstab heißt Neubau.
            </h3>
            <p className="mt-3 max-w-2xl text-sm font-semibold leading-relaxed text-black/70">
              Selbst wenn morgen jede hier dokumentierte Schrott-Immobilie saniert und der gesamte
              marktaktive Leerstand vermietet wäre — am Wohnungsmangel würde sich wenig ändern.
              Die Größenordnungen im Vergleich:
            </p>
            <div className="mt-7 space-y-5">
              <MassstabBalken
                label="Wohnungen in den hier dokumentierten Fällen"
                anzeige={`≈ ${fmt(betroffeneWE)}`}
                wert={betroffeneWE}
                max={EINORDNUNG.neubaubedarf2040.wert}
                color={ORANGE}
                sub="Summe der belegten Wohneinheiten in den ungelösten Fällen dieses Trackers"
              />
              <MassstabBalken
                label="Marktaktiver Leerstand in ganz Berlin"
                anzeige={`≈ ${fmt(EINORDNUNG.marktaktivBerlinWohnungen.wert)}`}
                wert={EINORDNUNG.marktaktivBerlinWohnungen.wert}
                max={EINORDNUNG.neubaubedarf2040.wert}
                color={RUST}
                sub="0,3–1,1 % des Bestands je nach Erhebung (CBRE/Berlin Hyp bzw. empirica)"
              />
              <MassstabBalken
                label="Neubaubedarf pro Jahr (Senatsziel)"
                anzeige={fmt(EINORDNUNG.neubauZielProJahr.wert)}
                wert={EINORDNUNG.neubauZielProJahr.wert}
                max={EINORDNUNG.neubaubedarf2040.wert}
                color={ANTHRA}
                sub={`tatsächlich fertiggestellt 2024: ${fmt(EINORDNUNG.fertigstellungen2024.wert)} — genehmigt 2024 nur ${fmt(EINORDNUNG.genehmigungen2024.wert)} (Tiefstand seit 2012)`}
              />
              <MassstabBalken
                label="Neubaubedarf bis 2040 (StEP Wohnen / IBB)"
                anzeige={fmt(EINORDNUNG.neubaubedarf2040.wert)}
                wert={EINORDNUNG.neubaubedarf2040.wert}
                max={EINORDNUNG.neubaubedarf2040.wert}
                color={DEEP}
                sub={`akutes Defizit laut Pestel-Institut bereits heute: ≈ ${fmt(EINORDNUNG.defizitPestel.wert)} Wohnungen`}
              />
            </div>
            <p className="mt-6 text-[11px] font-semibold text-black/40">
              Quellen:{' '}
              <a href={EINORDNUNG.neubauZielProJahr.quelleUrl} target="_blank" rel="noopener noreferrer" className="underline">Senatsziel 20.000/Jahr</a>
              {' · '}
              <a href={EINORDNUNG.fertigstellungen2024.quelleUrl} target="_blank" rel="noopener noreferrer" className="underline">Fertigstellungen 2024</a>
              {' · '}
              <a href={EINORDNUNG.genehmigungen2024.quelleUrl} target="_blank" rel="noopener noreferrer" className="underline">Baugenehmigungen</a>
              {' · '}
              <a href={EINORDNUNG.neubaubedarf2040.quelleUrl} target="_blank" rel="noopener noreferrer" className="underline">IBB / StEP Wohnen 2040</a>
              {' · '}
              <a href={EINORDNUNG.defizitPestel.quelleUrl} target="_blank" rel="noopener noreferrer" className="underline">Pestel-Institut</a>
            </p>
          </div>

          {/* c) Zweckentfremdungs-Bilanz + d) Zitate */}
          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            <div className="border-2 bg-white p-6 sm:p-8" style={{ borderColor: DEEP }}>
              <h3 style={{ ...display, color: DEEP, fontSize: 'clamp(1.2rem, 3vw, 1.7rem)' }}>
                Zweckentfremdungsverbot: Werkzeug, kein Wohnungsbauprogramm.
              </h3>
              <div className="mt-6 space-y-5">
                <MassstabBalken
                  label="Wegen Leerstands zurückgeführte Wohnungen 2023"
                  anzeige={`≈ ${fmt(EINORDNUNG.zweckentfremdungRueckfuehrung2023.wert)}`}
                  wert={EINORDNUNG.zweckentfremdungRueckfuehrung2023.wert}
                  max={EINORDNUNG.fertigstellungen2023.wert}
                  color={RUST}
                  sub="Summe aller Bezirke mit belastbaren Zahlen — Tendenz seit 2023 stark rückläufig"
                />
                <MassstabBalken
                  label="Im selben Jahr fertiggestellte Wohnungen"
                  anzeige={fmt(EINORDNUNG.fertigstellungen2023.wert)}
                  wert={EINORDNUNG.fertigstellungen2023.wert}
                  max={EINORDNUNG.fertigstellungen2023.wert}
                  color={DEEP}
                  sub="Baufertigstellungen Berlin 2023"
                />
              </div>
              <p className="mt-6 text-sm font-semibold leading-relaxed text-black/70">
                Das Zweckentfremdungsverbot ist ein wichtiges Instrument gegen Missstände im
                Einzelfall — als Wohnungsbauprogramm taugt es nicht: Sein gesamter Jahresertrag
                entspricht rund einem Zehntel der Fertigstellungen. Die zuständigen Stellen der
                Bezirksämter sind zudem chronisch unterbesetzt. Konsequenter Vollzug dort, wo
                Häuser verfallen — aber ohne die Illusion, so entstünde neuer Wohnraum.
              </p>
              <p className="mt-4 text-[11px] font-semibold text-black/40">
                Quelle:{' '}
                <a href={EINORDNUNG.zweckentfremdungRueckfuehrung2023.quelleUrl} target="_blank" rel="noopener noreferrer" className="underline">
                  Abgeordnetenhaus, Schriftliche Anfrage 19/24689
                </a>
                {' · '}
                <a href={EINORDNUNG.fertigstellungen2023.quelleUrl} target="_blank" rel="noopener noreferrer" className="underline">
                  Amt für Statistik Berlin-Brandenburg
                </a>
              </p>
            </div>

            <div className="flex flex-col justify-between gap-6">
              {EINORDNUNG_ZITATE.map((z) => (
                <blockquote key={z.quelleUrl} className="border-l-4 bg-white p-6" style={{ borderColor: ORANGE }}>
                  <p className="text-base font-bold leading-snug" style={{ color: DEEP }}>
                    „{z.zitat}"
                  </p>
                  <footer className="mt-3 text-xs font-semibold text-black/50">
                    {z.wer} —{' '}
                    <a href={z.quelleUrl} target="_blank" rel="noopener noreferrer" className="underline">
                      {z.quelleTitel} ↗
                    </a>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>

          {/* Kernbotschaft */}
          <div className="mt-10 px-6 py-8 text-center sm:px-10" style={{ backgroundColor: DEEP }}>
            <p className="mx-auto max-w-3xl" style={{ ...display, color: AMBER, fontSize: 'clamp(1.3rem, 3.5vw, 2rem)', lineHeight: 1.15 }}>
              Konsequenter Vollzug im Einzelfall. Neubau im großen Maßstab.
            </p>
            <p className="mx-auto mt-4 max-w-2xl text-sm font-semibold leading-relaxed text-white/70">
              Wer Leerstandsaktivierung als Lösung der Wohnungsnot verkauft, lenkt vom eigentlichen
              Problem ab: zu wenige Genehmigungen, zu wenige Fertigstellungen. Beides gehört auf
              die Tagesordnung — aber nur eines schafft neue Wohnungen.
            </p>
          </div>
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
            Der Zensus 2022 zählt jede am Stichtag leere Wohnung — auch zwischen zwei
            Mietverträgen oder während der Sanierung. Diese Zahlen beziffern also{' '}
            <strong>nicht</strong> das Ausmaß an Geisterhäusern (siehe{' '}
            <a href="#einordnung" className="underline" style={{ color: RUST }}>Einordnung</a>).
            Die Berichte zum Zweckentfremdungsverbot zeigen, was die Bezirksämter daraus machen.
          </p>

          {/* Zensus-Kacheln */}
          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {zensusLeer != null && (
              <div className="px-6 py-8" style={{ backgroundColor: DEEP }}>
                <div className="tabular-nums" style={{ ...display, color: AMBER, fontSize: 'clamp(2.2rem, 5vw, 3.2rem)', lineHeight: 1 }}>
                  {fmt(zensusLeer)}
                </div>
                <div className="mt-2 text-sm font-extrabold uppercase tracking-[0.15em] text-white">Leerstehende Wohnungen</div>
                <div className="mt-1 text-xs font-bold text-white/50">
                  Berlin, Zensus 2022 — inkl. Mieterwechsel und Sanierungen, keine Geisterhaus-Zahl
                </div>
              </div>
            )}
            {zensusQuote != null && (
              <div className="px-6 py-8" style={{ backgroundColor: RUST }}>
                <div className="tabular-nums text-white" style={{ ...display, fontSize: 'clamp(2.2rem, 5vw, 3.2rem)', lineHeight: 1 }}>
                  {String(zensusQuote).replace('.', ',')}%
                </div>
                <div className="mt-2 text-sm font-extrabold uppercase tracking-[0.15em] text-white">Leerstandsquote Berlin</div>
                <div className="mt-1 text-xs font-bold text-white/60">
                  {zensusQuoteDe != null
                    ? `unter der gesunden Reserve von 2–3 % — bundesweit: ${String(zensusQuoteDe).replace('.', ',')}%`
                    : 'unter der gesunden Fluktuationsreserve von 2–3 %'}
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
                  Anteil am Berliner Leerstand (bundesweit: über 50 %), Zensus 2022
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
          Hinsehen im Einzelfall.<br />Bauen im großen Maßstab.
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-sm font-semibold leading-relaxed text-white/60">
          Dieses Projekt dokumentiert verwahrloste Häuser, Ruinen und Problem-Leerstand
          in Berlin — Fall für Fall, mit öffentlich zugänglichen Quellen. Es ist ein
          Rechercheprojekt über belegte Einzelfälle, keine amtliche Statistik und keine
          Hochrechnung auf den Gesamtmarkt.
        </p>

        {/* Was daraus folgt */}
        <div className="mx-auto mt-12 grid max-w-4xl gap-6 text-left sm:grid-cols-3">
          <div className="border-t-2 pt-4" style={{ borderColor: AMBER }}>
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em]" style={{ color: AMBER }}>
              Vollzug im Einzelfall
            </h3>
            <p className="mt-2 text-xs font-semibold leading-relaxed text-white/50">
              Wo Häuser verfallen, müssen Bezirksämter konsequent handeln: Auflagen,
              Zwangsgelder, Ersatzvornahme — und wo nötig ein Treuhänder. Dafür brauchen
              die zuständigen Stellen endlich ausreichend Personal.
            </p>
          </div>
          <div className="border-t-2 pt-4" style={{ borderColor: AMBER }}>
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em]" style={{ color: AMBER }}>
              Eigentum verpflichtet
            </h3>
            <p className="mt-2 text-xs font-semibold leading-relaxed text-white/50">
              Wer sein Haus verrotten lässt, schadet Nachbarschaft und Stadtbild — dagegen
              hilft geltendes Recht, kein Enteignungssymbol. Wer saniert, vermietet und baut,
              verdient schnelle Verfahren statt Generalverdacht.
            </p>
          </div>
          <div className="border-t-2 pt-4" style={{ borderColor: AMBER }}>
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em]" style={{ color: AMBER }}>
              Vor allem: Bauen
            </h3>
            <p className="mt-2 text-xs font-semibold leading-relaxed text-white/50">
              Der große Hebel gegen die Wohnungsnot ist Neubau: schnellere Genehmigungen,
              beschleunigte Bebauungspläne, Aufstockung und Umnutzung. 2024 wurden nur
              9.772 Wohnungen genehmigt — der Tiefstand seit 2012.
            </p>
          </div>
        </div>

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

/** Kleiner horizontaler Vergleichsbalken für Prozentquoten (Einordnung, Block a). */
function QuoteBalken({
  label,
  wert,
  max,
  color,
  anzeige,
}: {
  label: string
  wert: number
  max: number
  color: string
  anzeige?: string
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-black/60">{label}</span>
        <span className="shrink-0 text-xs font-black tabular-nums" style={{ color: DEEP }}>
          {anzeige ?? `${String(wert).replace('.', ',')} %`}
        </span>
      </div>
      <div className="mt-1 h-4 w-full" style={{ backgroundColor: 'rgba(20,21,24,0.06)' }}>
        <div className="h-4" style={{ width: `${Math.min(100, (wert / max) * 100)}%`, backgroundColor: color }} />
      </div>
    </div>
  )
}

/** Proportionaler Größenvergleichs-Balken für absolute Wohnungszahlen (Einordnung, Blöcke b/c). */
function MassstabBalken({
  label,
  anzeige,
  wert,
  max,
  color,
  sub,
}: {
  label: string
  anzeige: string
  wert: number
  max: number
  color: string
  sub?: string
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[12px] font-extrabold uppercase tracking-[0.1em] text-black/70">{label}</span>
        <span className="shrink-0 text-sm font-black tabular-nums" style={{ color: DEEP }}>{anzeige}</span>
      </div>
      <div className="mt-1.5 h-6 w-full" style={{ backgroundColor: 'rgba(20,21,24,0.06)' }}>
        <div
          className="h-6"
          style={{ width: `${Math.max(0.4, Math.min(100, (wert / max) * 100))}%`, backgroundColor: color }}
        />
      </div>
      {sub && <p className="mt-1 text-[11px] font-semibold text-black/45">{sub}</p>}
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
