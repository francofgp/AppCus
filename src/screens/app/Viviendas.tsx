import { Link, useNavigate, useSearchParams } from 'react-router'
import { ChevronRight, List, Map as MapIcon, Plus, Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import { MapaDiferido as Mapa } from '@/components/bitacora/MapaDiferido'
import { TIPOS_VIVIENDA } from '@/data/catalogo'
import { fmtFecha } from '@/lib/dates'
import { TIPO_VIVIENDA_ICON } from '@/lib/textos'
import { useDemo } from '@/state/store'
import { buscarViviendas, conRol, persona, trabajosDe, vinculosActuales } from '@/state/selectors'
import { ScreenHeader } from '@/components/app/layout'
import { PendienteBadge } from '@/components/bitacora/common'
import { Badge } from '@/components/ui/primitives'

export function Viviendas() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const mapa = params.get('vista') === 'mapa'
  const s = useDemo((st) => st)
  const list = buscarViviendas(s, q)
  return (
    <div>
      <ScreenHeader
        title="Viviendas y locales"
        right={
          <Link to="/app/vivienda/nueva" aria-label="Nueva vivienda" className="grid size-10 place-items-center rounded-full bg-gas text-grafito">
            <Plus className="size-5" />
          </Link>
        }
      />
      <div className="px-4">
        <div role="tablist" aria-label="Ver como" className="mb-3 grid grid-cols-2 rounded-2xl bg-surface-2 p-1 text-[14px] font-bold">
          {[
            { id: false, label: 'Lista', icon: List },
            { id: true, label: 'Mapa', icon: MapIcon },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={mapa === id}
              onClick={() => setParams(id ? { vista: 'mapa' } : {}, { replace: true })}
              className={cn('flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl transition-colors', mapa === id ? 'bg-surface shadow-sm' : 'text-muted')}
            >
              <Icon className="size-4" aria-hidden /> {label}
            </button>
          ))}
        </div>
        {mapa ? (
          <Mapa onSelect={(id) => navigate(`/app/vivienda/${id}`)} className="h-[560px]" />
        ) : (
          <>

        <label className="flex h-12 items-center gap-2.5 rounded-2xl border border-line bg-surface px-3.5 focus-within:border-grafito">
          <Search className="size-5 text-muted" aria-hidden />
          <input
            value={q}
            onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })}
            className="h-full flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted/70"
            placeholder="Dirección, barrio o persona"
            aria-label="Buscar vivienda"
          />
        </label>
        <p className="mt-3 mb-2 px-1 text-[12.5px] text-muted">
          {list.length} {list.length === 1 ? 'resultado' : 'resultados'}
          {q && ' · también busca en dueños e inquilinos de antes'}
        </p>
        <ul className="flex flex-col gap-2">
          {list.map((v) => {
            const Icon = TIPO_VIVIENDA_ICON[v.tipo]
            const trabajos = trabajosDe(s, v.id)
            const dueno = persona(s, conRol(vinculosActuales(s.vinculos, v.id), 'propietario')[0]?.personaId)
            const enCurso = trabajos.some((t) => t.estado === 'en_curso')
            return (
              <li key={v.id}>
                <Link to={`/app/vivienda/${v.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 press-card">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-2 text-grafito">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-bold">
                      {v.direccion}
                      {v.unidad && <span className="font-semibold text-muted">, {v.unidad}</span>}
                    </p>
                    <p className="truncate text-[12.5px] text-muted">
                      {TIPOS_VIVIENDA[v.tipo]} · {v.barrio}, {v.localidad}
                      {dueno && ` · ${dueno.nombre}`}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {enCurso && <Badge tone="dark">En curso</Badge>}
                      <Badge>
                        {trabajos.length} trabajo{trabajos.length === 1 ? '' : 's'}
                        {trabajos[0] && ` · último ${fmtFecha(trabajos[0].fecha)}`}
                      </Badge>
                      {v.pendiente && <PendienteBadge />}
                    </div>
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden />
                </Link>
              </li>
            )
          })}
        </ul>
        {list.length === 0 && (
          <div className="mt-6 rounded-3xl border border-dashed border-line p-6 text-center">
            <p className="text-[15px] font-bold">No está en tu bitácora</p>
            <p className="mt-1 text-[13px] text-muted">Cargala con la dirección o pegando un link de Google Maps.</p>
            <Link to="/app/vivienda/nueva" className="mt-4 inline-flex h-11 items-center gap-2 rounded-2xl bg-gas px-4 text-[14px] font-bold text-grafito">
              <Plus className="size-4" /> Nueva vivienda
            </Link>
          </div>
        )}
          </>
        )}
      </div>
    </div>
  )
}
