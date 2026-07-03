import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect, useCallback } from 'react'
import { getStats, upsertStat, deleteStat } from '../../server/stats'
import { fmt, kennzahlLabel } from '../../lib/design-data'
import { BEZIRKE } from '../../lib/status'
import { DEEP, ORANGE, RUST, display } from '../../lib/campaign'

export const Route = createFileRoute('/admin/stats')({
  component: StatsAdmin,
})

const cellInput =
  'w-24 border-2 border-black/10 bg-white px-2 py-1 text-sm font-medium focus:border-[#E8590C] focus:outline-none'
const inputCls =
  'w-full border-2 border-black/10 bg-white px-3 py-2 text-sm font-medium focus:border-[#E8590C] focus:outline-none'

const EMPTY_NEW = { bezirk: 'Berlin', jahr: new Date().getFullYear(), kennzahl: '', wert: 0, quelle: '' }

function StatsAdmin() {
  const [stats, setStats] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<any | null>(null)
  const [adding, setAdding] = useState(false)
  const [neu, setNeu] = useState<any>(EMPTY_NEW)

  const load = useCallback(async () => {
    setLoading(true)
    const data = await getStats()
    setStats(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleSave = async () => {
    if (editing) {
      await upsertStat({ data: editing })
      setEditing(null)
      load()
    }
  }

  const handleAdd = async () => {
    if (!neu.kennzahl) return
    await upsertStat({ data: { ...neu, jahr: Number(neu.jahr), wert: Number(neu.wert) } })
    setAdding(false)
    setNeu(EMPTY_NEW)
    load()
  }

  const handleDelete = async (id: number) => {
    if (confirm('Kennzahl wirklich löschen?')) {
      await deleteStat({ data: id })
      load()
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-8">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-black/30">Laden…</p>
      </main>
    )
  }

  const sorted = [...stats].sort(
    (a, b) => a.kennzahl.localeCompare(b.kennzahl) || a.bezirk.localeCompare(b.bezirk) || b.jahr - a.jahr,
  )

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="h-1.5 w-24" style={{ backgroundColor: ORANGE }} />
          <h1 className="mt-3" style={{ ...display, color: DEEP, fontSize: '1.7rem' }}>
            Leerstand-Kennzahlen.
          </h1>
          <p className="mt-2 max-w-xl text-sm font-medium text-black/50">
            Amtliche Kennzahlen je Bezirk, Jahr und Kennzahl — Quellen: Zensus 2022 und
            Berichte der Bezirksämter zum Zweckentfremdungsverbot.
          </p>
        </div>
        <button
          onClick={() => setAdding(true)}
          className="rounded-full px-5 py-2 text-[12px] font-extrabold uppercase tracking-[0.1em] text-white transition-transform hover:scale-105"
          style={{ backgroundColor: RUST }}
        >
          + Neue Kennzahl
        </button>
      </div>

      {adding && (
        <div className="mt-5 border-2 bg-white p-5" style={{ borderColor: DEEP }}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] font-extrabold uppercase tracking-[0.15em] text-black/50">Bezirk</label>
              <select value={neu.bezirk} onChange={(e) => setNeu({ ...neu, bezirk: e.target.value })} className={inputCls}>
                {['Berlin', 'Deutschland', ...BEZIRKE].map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-extrabold uppercase tracking-[0.15em] text-black/50">Jahr</label>
              <input type="number" value={neu.jahr} onChange={(e) => setNeu({ ...neu, jahr: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-extrabold uppercase tracking-[0.15em] text-black/50">Kennzahl (Schlüssel)</label>
              <input value={neu.kennzahl} onChange={(e) => setNeu({ ...neu, kennzahl: e.target.value })} className={inputCls} placeholder="z.B. leerstehende_wohnungen_ermittelt" />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-extrabold uppercase tracking-[0.15em] text-black/50">Wert</label>
              <input type="number" step="any" value={neu.wert} onChange={(e) => setNeu({ ...neu, wert: e.target.value })} className={inputCls} />
            </div>
            <div className="sm:col-span-2 lg:col-span-4">
              <label className="mb-1 block text-[11px] font-extrabold uppercase tracking-[0.15em] text-black/50">Quelle</label>
              <input value={neu.quelle} onChange={(e) => setNeu({ ...neu, quelle: e.target.value })} className={inputCls} placeholder="Bezeichnung + URL" />
            </div>
          </div>
          <div className="mt-4 flex gap-3">
            <button onClick={handleAdd} disabled={!neu.kennzahl} className="rounded-full px-5 py-2 text-[12px] font-extrabold uppercase tracking-[0.1em] text-white disabled:opacity-40" style={{ backgroundColor: RUST }}>
              Speichern
            </button>
            <button onClick={() => setAdding(false)} className="rounded-full border-2 px-5 py-2 text-[12px] font-extrabold uppercase tracking-[0.1em]" style={{ borderColor: DEEP, color: DEEP }}>
              Abbrechen
            </button>
          </div>
        </div>
      )}

      <div className="mt-5 overflow-x-auto border-2 bg-white" style={{ borderColor: DEEP }}>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ backgroundColor: DEEP }}>
              <th className="px-4 py-2.5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Kennzahl</th>
              <th className="px-4 py-2.5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Bezirk</th>
              <th className="px-4 py-2.5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Jahr</th>
              <th className="px-4 py-2.5 text-right text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Wert</th>
              <th className="px-4 py-2.5 text-right text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Aktionen</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((s) => (
              <tr key={s.id} className="border-b border-black/5 last:border-0 hover:bg-[#FBEFE3]">
                <td className="max-w-md px-4 py-2.5 font-bold" title={s.quelle || undefined}>{kennzahlLabel(s.kennzahl)}</td>
                <td className="whitespace-nowrap px-4 py-2.5 font-medium text-black/60">{s.bezirk}</td>
                <td className="px-4 py-2.5 tabular-nums font-medium">
                  {editing?.id === s.id ? (
                    <input type="number" value={editing.jahr} onChange={(e) => setEditing({ ...editing, jahr: parseInt(e.target.value) })} className={cellInput} />
                  ) : s.jahr}
                </td>
                <td className="px-4 py-2.5 text-right tabular-nums font-medium">
                  {editing?.id === s.id ? (
                    <input type="number" step="any" value={editing.wert} onChange={(e) => setEditing({ ...editing, wert: parseFloat(e.target.value) })} className={cellInput} />
                  ) : fmt(s.wert)}
                </td>
                <td className="whitespace-nowrap px-4 py-2.5 text-right">
                  {editing?.id === s.id ? (
                    <>
                      <button onClick={handleSave} className="mr-3 text-xs font-extrabold uppercase tracking-wide hover:underline" style={{ color: RUST }}>
                        Speichern
                      </button>
                      <button onClick={() => setEditing(null)} className="text-xs font-extrabold uppercase tracking-wide text-black/40 hover:underline">
                        Abbrechen
                      </button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => setEditing({ ...s })} className="mr-3 text-xs font-extrabold uppercase tracking-wide hover:underline" style={{ color: DEEP }}>
                        Bearbeiten
                      </button>
                      <button onClick={() => handleDelete(s.id)} className="text-xs font-extrabold uppercase tracking-wide text-black/40 hover:text-red-700 hover:underline">
                        Löschen
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}
