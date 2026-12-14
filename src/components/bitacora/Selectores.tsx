import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { Building2, Check, ChevronDown, Plus, Search, X } from 'lucide-react'
import { MAX_TIPOS_VISIBLES } from '@/data/catalogo'
import type { TipoId } from '@/data/types'
import { cn, normalize } from '@/lib/utils'
import { agregarAmbiente, crearTipoPropio, toast } from '@/state/actions'
import { useDemo } from '@/state/store'
import { ambientesDe, buscarViviendas, direccionCompleta, infoTipo, ordenarViviendas, tiposPorUso, vivienda } from '@/state/selectors'
import { Button } from '@/components/ui/button'
import { Sheet } from '@/components/ui/overlay'
import { Switch, inputClass } from '@/components/ui/primitives'

function Buscador({ value, onChange, placeholder, label }: { value: string; onChange: (v: string) => void; placeholder: string; label: string }) {
  return (
    <label className="flex h-12 items-center gap-2.5 rounded-2xl border border-line bg-surface px-3.5 focus-within:border-grafito">
      <Search className="size-5 shrink-0 text-muted" aria-hidden />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted/70" placeholder={placeholder} aria-label={label} />
      {value && (
        <button type="button" onClick={() => onChange('')} aria-label="Borrar la búsqueda" className="grid size-7 cursor-pointer place-items-center rounded-full bg-surface-2">
          <X className="size-3.5" />
        </button>
      )}
    </label>
  )
}

/**
 * Elegir la vivienda o local: buscador arriba, "nueva vivienda o local" primero y la lista en orden alfabético.
 * `volver`: a dónde regresa la carga de una vivienda nueva (con `vivienda=<id>` agregado).
 */
export function ViviendaPicker({ value, onChange, volver }: { value: string; onChange: (id: string) => void; volver: string }) {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const v = useDemo((s) => vivienda(s, value))
  const lista = useDemo((s) => ordenarViviendas(buscarViviendas(s, q)))
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={cn(inputClass, 'flex cursor-pointer items-center gap-3 text-left')} aria-haspopup="dialog">
        <Building2 className="size-5 shrink-0 text-muted" aria-hidden />
        <span className={cn('min-w-0 flex-1 truncate', !v && 'text-muted/80')}>{v ? direccionCompleta(v) : 'Elegí una vivienda o local'}</span>
        <ChevronDown className="size-5 shrink-0 text-muted" aria-hidden />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Vivienda o local">
        <div className="flex flex-col gap-3">
          <Buscador value={q} onChange={setQ} placeholder="Calle, barrio o dueño" label="Buscar vivienda" />
          <button
            type="button"
            onClick={() => navigate(`/app/vivienda/nueva?volver=${encodeURIComponent(volver)}`)}
            className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-grafito-3/50 px-3 py-3 text-left text-[14.5px] font-bold hover:border-grafito"
          >
            <span className="grid size-9 place-items-center rounded-xl bg-gas text-grafito">
              <Plus className="size-5" aria-hidden />
            </span>
            Nueva vivienda o local
          </button>
          <ul className="flex flex-col divide-y divide-line">
            {lista.map((x) => (
              <li key={x.id}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(x.id)
                    setOpen(false)
                  }}
                  aria-pressed={x.id === value}
                  className="flex w-full cursor-pointer items-center gap-3 py-3 text-left press-row"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14.5px] font-semibold">
                      {x.direccion}
                      {x.unidad && <span className="text-muted">, {x.unidad}</span>}
                    </span>
                    <span className="block text-[12.5px] text-muted">
                      {x.barrio}, {x.localidad}
                    </span>
                  </span>
                  {x.id === value && <Check className="size-5 text-grafito" aria-hidden />}
                </button>
              </li>
            ))}
          </ul>
          {!lista.length && <p className="py-4 text-center text-[14px] text-muted">No hay ninguna con "{q}". Cargala como nueva.</p>}
        </div>
      </Sheet>
    </>
  )
}

/**
 * "Qué se hizo" / "De qué es": hasta 8 tipos (de fábrica y propios), del más usado al menos, y "Otro…" con el resto
 * y la opción de crear uno propio, que queda solo en esta cuenta.
 */
export function TipoChips({ value, onChange }: { value: TipoId; onChange: (t: TipoId) => void }) {
  const orden = useDemo(tiposPorUso)
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [tramite, setTramite] = useState(false)
  const visibles = orden.slice(0, MAX_TIPOS_VISIBLES)
  const elegidoAfuera = !visibles.includes(value)
  const n = normalize(q.trim())
  const filtrados = orden.filter((id) => normalize(infoTipo(id).label).includes(n))
  const existe = orden.some((id) => normalize(infoTipo(id).label) === n)
  const chip = (id: TipoId) => (
    <button
      key={id}
      type="button"
      role="radio"
      aria-checked={value === id}
      onClick={() => onChange(id)}
      className={cn('h-10 cursor-pointer rounded-xl border px-3 text-[14px] font-semibold transition-colors duration-150', value === id ? 'border-grafito bg-grafito text-white' : 'border-line bg-surface text-fg hover:border-grafito-3')}
    >
      {infoTipo(id).label}
    </button>
  )
  const cerrar = () => {
    setOpen(false)
    setQ('')
    setTramite(false)
  }
  return (
    <>
      <div role="radiogroup" aria-label="Tipo de trabajo" className="flex flex-wrap gap-1.5">
        {visibles.map(chip)}
        {elegidoAfuera && chip(value)}
        <button type="button" onClick={() => setOpen(true)} className="h-10 cursor-pointer rounded-xl border border-dashed border-grafito-3/50 px-3 text-[14px] font-semibold text-grafito-3 hover:border-grafito">
          Otro…
        </button>
      </div>
      <Sheet open={open} onClose={cerrar} title="Otro tipo de trabajo">
        <div className="flex flex-col gap-3">
          <Buscador value={q} onChange={setQ} placeholder="Buscá o escribí uno nuevo" label="Buscar tipo de trabajo" />
          <ul className="flex flex-col divide-y divide-line">
            {filtrados.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(id)
                    cerrar()
                  }}
                  className="flex w-full cursor-pointer items-center gap-3 py-3 text-left press-row"
                >
                  <span className="flex-1 text-[14.5px] font-semibold">{infoTipo(id).label}</span>
                  {infoTipo(id).propio && <span className="text-[12px] text-muted">tuyo</span>}
                  {value === id && <Check className="size-5" aria-hidden />}
                </button>
              </li>
            ))}
          </ul>
          {q.trim() && !existe && (
            <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface-2/60 p-3">
              <label className="flex items-center justify-between gap-3">
                <span>
                  <span className="block text-[14px] font-bold">¿Pasa por Ecogas?</span>
                  <span className="block text-[12.5px] text-muted">Si lleva trámite con la firma de un matriculado.</span>
                </span>
                <Switch checked={tramite} onChange={setTramite} label="Pasa por Ecogas" />
              </label>
              <Button
                variant="gas"
                block
                onClick={() => {
                  const id = crearTipoPropio(q.trim(), tramite)
                  onChange(id)
                  toast(`"${q.trim()}" quedó en tu lista. Solo lo ves vos.`, 'ok')
                  cerrar()
                }}
              >
                <Plus className="size-4" aria-hidden /> Crear "{q.trim()}"
              </Button>
            </div>
          )}
          <p className="text-[12.5px] text-muted">Los que creás quedan solo en tu cuenta. Se ven {MAX_TIPOS_VISIBLES} a la vez, los que más usás primero.</p>
        </div>
      </Sheet>
    </>
  )
}

/** Ambientes de un trabajo (varios). Los nuevos quedan guardados en la vivienda: son los cuartos de esa casa. */
export function AmbientesPicker({ viviendaId, value, onChange }: { viviendaId?: string; value: string[]; onChange: (v: string[]) => void }) {
  const todos = useDemo((s) => ambientesDe(s, viviendaId))
  const propios = useDemo((s) => vivienda(s, viviendaId)?.ambientes ?? [])
  const [q, setQ] = useState('')
  const n = normalize(q.trim())
  const lista = todos.filter((a) => normalize(a).includes(n))
  const existe = todos.some((a) => normalize(a) === n)
  const alternar = (a: string) => onChange(value.includes(a) ? value.filter((x) => x !== a) : [...value, a])
  return (
    <div className="flex flex-col gap-2">
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Ambientes elegidos">
          {value.map((a) => (
            <li key={a}>
              <button type="button" onClick={() => alternar(a)} aria-label={`Sacar ${a}`} className="flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-grafito pr-2 pl-3 text-[14px] font-semibold text-white">
                {a} <X className="size-3.5 text-white/70" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Buscador value={q} onChange={setQ} placeholder="Buscá o escribí uno (ej: Baño patio)" label="Buscar ambiente" />
      <div className="flex flex-wrap gap-1.5">
        {lista
          .filter((a) => !value.includes(a))
          .slice(0, q ? 12 : 8)
          .map((a) => (
            <button key={a} type="button" onClick={() => alternar(a)} className="h-9 cursor-pointer rounded-xl border border-line bg-surface px-3 text-[13.5px] font-semibold hover:border-grafito-3">
              {a}
              {propios.includes(a) && <span className="ml-1 text-[11px] font-bold text-muted">· de esta casa</span>}
            </button>
          ))}
        {q.trim() && !existe && (
          <button
            type="button"
            onClick={() => {
              const nombre = q.trim()
              if (viviendaId) agregarAmbiente(viviendaId, nombre)
              onChange([...value, nombre])
              setQ('')
            }}
            className="flex h-9 cursor-pointer items-center gap-1 rounded-xl bg-gas px-3 text-[13.5px] font-bold text-grafito"
          >
            <Plus className="size-4" aria-hidden /> Agregar "{q.trim()}"
          </button>
        )}
      </div>
    </div>
  )
}

/** Campo con título para formularios que no pueden ir dentro de un <label> (tienen varios botones). */
export function Bloque({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1.5 text-[13px] font-bold text-grafito-3">{label}</p>
      {children}
      {hint && <p className="mt-1 text-[12px] text-muted">{hint}</p>}
    </div>
  )
}

