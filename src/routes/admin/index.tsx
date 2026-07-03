import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect, useCallback, useMemo } from 'react'
import { getObjekte, createObjekt, updateObjekt, deleteObjekt } from '../../server/objekte'
import { BEZIRKE, STATUS_OPTIONS } from '../../lib/status'
import { fmt } from '../../lib/design-data'
import { AMBER, DEEP, ORANGE, RUST, display, statusChip } from '../../lib/campaign'

export const Route = createFileRoute('/admin/')({
  component: ObjekteAdmin,
})

const inputCls =
  'w-full border-2 border-black/10 bg-white px-3 py-2 text-sm font-medium focus:border-[#E8590C] focus:outline-none'
const labelCls = 'mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.15em] text-black/50'

function ObjekteAdmin() {
  const [objekte, setObjekte] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<any | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState('')

  const loadObjekte = useCallback(async () => {
    setLoading(true)
    const data = await getObjekte()
    setObjekte(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    loadObjekte()
  }, [loadObjekte])

  const filtered = useMemo(() => {
    if (!filter) return objekte
    const f = filter.toLowerCase()
    return objekte.filter(
      (o) =>
        o.titel.toLowerCase().includes(f) ||
        o.bezirk.toLowerCase().includes(f) ||
        (o.adresse || '').toLowerCase().includes(f) ||
        (o.eigentuemer || '').toLowerCase().includes(f) ||
        o.status.includes(f),
    )
  }, [objekte, filter])

  const emptyObjekt = {
    titel: '',
    beschreibung: '',
    lat: 52.52,
    lng: 13.405,
    coordsGeschaetzt: false,
    adresse: '',
    bezirk: BEZIRKE[0],
    status: 'verwahrlost',
    eigentuemer: '',
    leerstandSeit: '',
    wohneinheiten: null,
    massnahmen: '',
    quellen: '',
    konfidenz: 'mittel',
    verifiziert: false,
  }

  const handleSave = async (data: any) => {
    if (data.id) {
      await updateObjekt({ data })
    } else {
      await createObjekt({ data })
    }
    setShowForm(false)
    setEditing(null)
    loadObjekte()
  }

  const handleDelete = async (id: number) => {
    if (confirm('Objekt wirklich löschen?')) {
      await deleteObjekt({ data: id })
      loadObjekte()
    }
  }

  if (loading) {
    return (
      <Wrapper>
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-black/30">Laden…</p>
      </Wrapper>
    )
  }

  if (showForm || editing) {
    return (
      <Wrapper>
        <ObjektForm
          initial={editing || emptyObjekt}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditing(null) }}
        />
      </Wrapper>
    )
  }

  return (
    <Wrapper>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="h-1.5 w-24" style={{ backgroundColor: ORANGE }} />
          <h1 className="mt-3" style={{ ...display, color: DEEP, fontSize: '1.7rem' }}>
            {fmt(objekte.length)} Objekte.
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Suchen: Titel, Bezirk, Adresse, Status…"
            className="w-72 border-2 border-black/10 bg-white px-3 py-2 text-sm font-medium focus:border-[#E8590C] focus:outline-none"
          />
          <button
            onClick={() => setShowForm(true)}
            className="rounded-full px-5 py-2 text-[12px] font-extrabold uppercase tracking-[0.1em] text-white transition-transform hover:scale-105"
            style={{ backgroundColor: RUST }}
          >
            + Neues Objekt
          </button>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto border-2 bg-white" style={{ borderColor: DEEP }}>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ backgroundColor: DEEP }}>
              <th className="px-4 py-2.5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Titel</th>
              <th className="px-4 py-2.5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Bezirk</th>
              <th className="px-4 py-2.5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Status</th>
              <th className="px-4 py-2.5 text-right text-[10px] font-black uppercase tracking-[0.2em] text-white/80">WE</th>
              <th className="px-4 py-2.5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Konfidenz</th>
              <th className="px-4 py-2.5 text-right text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Aktionen</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => {
              const chip = statusChip(o.status)
              return (
                <tr key={o.id} className="border-b border-black/5 last:border-0 hover:bg-[#FBEFE3]">
                  <td className="max-w-md px-4 py-2.5 font-bold">{o.titel}</td>
                  <td className="whitespace-nowrap px-4 py-2.5 font-medium text-black/60">{o.bezirk}</td>
                  <td className="whitespace-nowrap px-4 py-2.5">
                    <span
                      className="px-2 py-0.5 text-[10px] font-black tracking-[0.12em]"
                      style={{ backgroundColor: chip.bg, color: chip.fg }}
                    >
                      {chip.label}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right font-bold tabular-nums">
                    {o.wohneinheiten != null ? fmt(o.wohneinheiten) : <span className="text-black/30">—</span>}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 font-medium text-black/60">
                    {o.konfidenz || '—'}{o.verifiziert ? ' ✓' : ''}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right">
                    <button
                      onClick={() => setEditing(o)}
                      className="mr-3 text-xs font-extrabold uppercase tracking-wide hover:underline"
                      style={{ color: RUST }}
                    >
                      Bearbeiten
                    </button>
                    <button
                      onClick={() => handleDelete(o.id)}
                      className="text-xs font-extrabold uppercase tracking-wide text-black/40 hover:text-red-700 hover:underline"
                    >
                      Löschen
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="px-4 py-10 text-center text-sm font-bold text-black/30">Nichts gefunden.</p>
        )}
      </div>
    </Wrapper>
  )
}

function Wrapper({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto max-w-6xl px-5 py-8">{children}</main>
}

/** Hält nur die Felder, die die Server-Funktionen kennen — verhindert, dass
 *  Timestamps oder abgeleitete Felder aus dem Loader zurückgeschrieben werden. */
function sanitize(form: any) {
  const num = (v: any) => (v === '' || v === null || v === undefined || Number.isNaN(Number(v)) ? null : Number(v))
  return {
    ...(form.id ? { id: form.id } : {}),
    titel: form.titel,
    beschreibung: form.beschreibung || '',
    lat: Number(form.lat) || 52.52,
    lng: Number(form.lng) || 13.405,
    coordsGeschaetzt: !!form.coordsGeschaetzt,
    adresse: form.adresse || '',
    bezirk: form.bezirk,
    status: form.status,
    eigentuemer: form.eigentuemer || '',
    leerstandSeit: form.leerstandSeit || '',
    wohneinheiten: num(form.wohneinheiten),
    massnahmen: form.massnahmen || '',
    quellen: form.quellen || '',
    konfidenz: form.konfidenz || '',
    verifiziert: !!form.verifiziert,
  }
}

function jsonOk(value: string): boolean {
  if (!value) return true
  try {
    return Array.isArray(JSON.parse(value))
  } catch {
    return false
  }
}

function ObjektForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: any
  onSave: (data: any) => void
  onCancel: () => void
}) {
  const [form, setForm] = useState(initial)
  const set = (key: string, value: any) => setForm((f: any) => ({ ...f, [key]: value }))

  const quellenValid = jsonOk(form.quellen || '')

  return (
    <div className="border-2 bg-white p-6 sm:p-8" style={{ borderColor: DEEP }}>
      <div className="h-1.5 w-24" style={{ backgroundColor: ORANGE }} />
      <h2 className="mt-3" style={{ ...display, color: DEEP, fontSize: '1.4rem' }}>
        {form.id ? 'Objekt bearbeiten.' : 'Neues Objekt.'}
      </h2>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className={labelCls}>Titel</label>
          <input value={form.titel} onChange={(e) => set('titel', e.target.value)} className={inputCls} />
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>Beschreibung</label>
          <textarea
            value={form.beschreibung || ''}
            onChange={(e) => set('beschreibung', e.target.value)}
            rows={4}
            className={inputCls}
          />
        </div>

        <div className="sm:col-span-2">
          <label className={labelCls}>Status</label>
          <div className="flex flex-wrap gap-2">
            {STATUS_OPTIONS.map((s) => {
              const chip = statusChip(s)
              const active = form.status === s
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => set('status', s)}
                  className={`px-3 py-1.5 text-[11px] font-black tracking-[0.1em] transition-opacity ${active ? '' : 'opacity-30 hover:opacity-60'}`}
                  style={{ backgroundColor: chip.bg, color: chip.fg }}
                >
                  {chip.label}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <label className={labelCls}>Bezirk</label>
          <select value={form.bezirk} onChange={(e) => set('bezirk', e.target.value)} className={inputCls}>
            {BEZIRKE.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>Adresse</label>
          <input value={form.adresse || ''} onChange={(e) => set('adresse', e.target.value)} className={inputCls} placeholder="Straße Nr., PLZ Berlin" />
        </div>

        <div>
          <label className={labelCls}>Eigentümer (nur öffentlich belegt!)</label>
          <input
            value={form.eigentuemer || ''}
            onChange={(e) => set('eigentuemer', e.target.value)}
            className={inputCls}
            placeholder="leer lassen, wenn nicht öffentlich benannt"
          />
        </div>
        <div>
          <label className={labelCls}>Leerstand seit</label>
          <input value={form.leerstandSeit || ''} onChange={(e) => set('leerstandSeit', e.target.value)} className={inputCls} placeholder="z.B. ca. 2016" />
        </div>

        <div>
          <label className={labelCls}>Wohneinheiten</label>
          <input
            type="number"
            value={form.wohneinheiten ?? ''}
            onChange={(e) => set('wohneinheiten', e.target.value === '' ? null : parseInt(e.target.value))}
            className={inputCls}
            placeholder="leer = nicht belegt, 0 = keine Wohnnutzung"
          />
        </div>
        <div>
          <label className={labelCls}>Konfidenz</label>
          <select value={form.konfidenz || ''} onChange={(e) => set('konfidenz', e.target.value)} className={inputCls}>
            <option value="">— nicht eingestuft —</option>
            <option value="hoch">hoch</option>
            <option value="mittel">mittel</option>
            <option value="niedrig">niedrig</option>
          </select>
        </div>

        <div>
          <label className={labelCls}>Breitengrad (Lat)</label>
          <input type="number" step="0.0001" value={form.lat} onChange={(e) => set('lat', parseFloat(e.target.value))} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Längengrad (Lng)</label>
          <input type="number" step="0.0001" value={form.lng} onChange={(e) => set('lng', parseFloat(e.target.value))} className={inputCls} />
        </div>

        <div className="flex items-center gap-6 sm:col-span-2">
          <label className="flex items-center gap-2 text-sm font-bold text-black/70">
            <input
              type="checkbox"
              checked={!!form.coordsGeschaetzt}
              onChange={(e) => set('coordsGeschaetzt', e.target.checked)}
            />
            Koordinaten geschätzt (Bezirkszentrum)
          </label>
          <label className="flex items-center gap-2 text-sm font-bold text-black/70">
            <input
              type="checkbox"
              checked={!!form.verifiziert}
              onChange={(e) => set('verifiziert', e.target.checked)}
            />
            unabhängig gegengeprüft
          </label>
        </div>

        <div className="sm:col-span-2">
          <label className={labelCls}>Maßnahmen des Bezirksamts</label>
          <textarea
            value={form.massnahmen || ''}
            onChange={(e) => set('massnahmen', e.target.value)}
            rows={3}
            className={inputCls}
            placeholder="Zweckentfremdungsverfahren, Zwangsgelder, Treuhänder …"
          />
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>
            Quellen (JSON){' '}
            {!quellenValid && <span className="text-red-600">— kein gültiges JSON-Array!</span>}
          </label>
          <textarea
            value={form.quellen || ''}
            onChange={(e) => set('quellen', e.target.value)}
            rows={3}
            className={`${inputCls} font-mono text-xs ${quellenValid ? '' : 'border-red-500'}`}
            placeholder='[{"titel":"Tagesspiegel: …","url":"https://…"}]'
          />
        </div>
      </div>

      <div className="mt-8 flex gap-3">
        <button
          onClick={() => onSave(sanitize(form))}
          disabled={!form.titel || !quellenValid}
          className="rounded-full px-6 py-2.5 text-[12px] font-extrabold uppercase tracking-[0.12em] text-white transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40"
          style={{ backgroundColor: RUST }}
        >
          Speichern
        </button>
        <button
          onClick={onCancel}
          className="rounded-full border-2 px-6 py-2.5 text-[12px] font-extrabold uppercase tracking-[0.12em] transition-colors hover:bg-black/5"
          style={{ borderColor: DEEP, color: DEEP }}
        >
          Abbrechen
        </button>
      </div>
    </div>
  )
}
