import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { ChevronRight, Minus, Plus, Printer, Receipt } from 'lucide-react'
import { ESTADOS_PRESUPUESTO, MANO_DE_OBRA, MATERIALES } from '@/data/catalogo'
import type { EstadoPresupuesto } from '@/data/types'
import { addDays, fmtFecha } from '@/lib/dates'
import { cn, formatARS } from '@/lib/utils'
import { agregarItem, cambiarCantidad, cambiarEstadoPresupuesto, toast } from '@/state/actions'
import { useDemo } from '@/state/store'
import { direccionCompleta, persona, totalPresupuesto, vivienda } from '@/state/selectors'
import { Screen, ScreenHeader } from '@/components/app/layout'
import { Button } from '@/components/ui/button'
import { Sheet } from '@/components/ui/overlay'
import { Badge, type BadgeTone } from '@/components/ui/primitives'

const ESTADO_TONE: Record<EstadoPresupuesto, BadgeTone> = { borrador: 'neutral', enviado: 'info', aceptado: 'ok', rechazado: 'danger' }

export function Presupuestos() {
  const s = useDemo((st) => st)
  return (
    <div>
      <ScreenHeader title="Presupuestos" />
      <div className="px-4">
        <ul className="flex flex-col gap-2">
          {s.presupuestos.map((p) => (
            <li key={p.id}>
              <Link to={`/app/presupuesto/${p.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 press-card">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2">
                  <Receipt className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14.5px] font-bold">{p.titulo}</p>
                  <p className="truncate text-[12.5px] text-muted">
                    N° {p.numero} · {persona(s, p.clienteId)?.nombre} · {fmtFecha(p.fecha)}
                  </p>
                  <Badge tone={ESTADO_TONE[p.estado]} className="mt-1.5">
                    {ESTADOS_PRESUPUESTO[p.estado]}
                  </Badge>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-[14.5px] font-bold tabular">{formatARS(totalPresupuesto(p.items))}</span>
                  <ChevronRight className="size-4 text-muted" aria-hidden />
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 rounded-2xl bg-surface-2 p-3 text-[12.5px] leading-snug text-muted">
          La mano de obra sale de la lista del Círculo Argentino de Gasistas y Plomeros (AMBA, junio de 2026), como ejemplo. Los materiales tienen precios inventados. Para la lista de materiales está la calculadora (en el inicio); el cálculo de diámetros espera tu planilla.
        </p>
      </div>
    </div>
  )
}

function AgregarSheet({ id, open, onClose }: { id: string; open: boolean; onClose: () => void }) {
  const [tab, setTab] = useState<'mano' | 'material'>('mano')
  const items = tab === 'mano' ? MANO_DE_OBRA : MATERIALES
  return (
    <Sheet open={open} onClose={onClose} title="Agregar ítem">
      <div className="mb-3 inline-flex rounded-xl bg-surface-2 p-1 text-[13px] font-bold">
        {(['mano', 'material'] as const).map((t) => (
          <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)} className={cn('cursor-pointer rounded-lg px-3 py-1.5', tab === t ? 'bg-surface shadow-sm' : 'text-muted')}>
            {t === 'mano' ? 'Mano de obra' : 'Materiales'}
          </button>
        ))}
      </div>
      <ul className="flex flex-col divide-y divide-line">
        {items.map((it) => (
          <li key={it.desc}>
            <button
              type="button"
              onClick={() => {
                agregarItem(id, { desc: it.desc, cant: 1, unidad: it.unidad, precio: it.precio, tipo: tab })
                toast(`Agregado: ${it.desc}`, 'ok')
              }}
              className="flex w-full cursor-pointer items-center gap-3 py-3 text-left press-row"
            >
              <span className="flex-1 text-[14px] font-semibold">{it.desc}</span>
              <span className="text-[13px] text-muted tabular">
                {formatARS(it.precio)} / {it.unidad}
              </span>
              <Plus className="size-4 text-grafito" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  )
}

export function Presupuesto() {
  const { id = '' } = useParams()
  const s = useDemo((st) => st)
  const p = s.presupuestos.find((x) => x.id === id)
  const [agregar, setAgregar] = useState(false)
  if (!p) return <Navigate to="/app/presupuestos" replace />
  const v = vivienda(s, p.viviendaId)!
  const cliente = persona(s, p.clienteId)
  const mano = p.items.filter((i) => i.tipo === 'mano')
  const materiales = p.items.filter((i) => i.tipo === 'material')
  const editable = p.estado === 'borrador' || p.estado === 'enviado'

  const grupo = (titulo: string, list: typeof p.items) =>
    list.length ? (
      <div>
        <p className="mb-1 px-1 text-[12px] font-extrabold tracking-[0.08em] text-muted uppercase">{titulo}</p>
        <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-surface">
          {list.map((it) => {
            const index = p.items.indexOf(it)
            return (
              <li key={`${it.desc}-${index}`} className="flex items-center gap-2 px-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold">{it.desc}</p>
                  <p className="text-[12px] text-muted tabular">
                    {formatARS(it.precio)} / {it.unidad}
                  </p>
                </div>
                {editable ? (
                  <div className="flex items-center gap-1">
                    <button type="button" aria-label={`Menos ${it.desc}`} onClick={() => cambiarCantidad(p.id, index, it.cant - 1)} className="grid size-8 cursor-pointer place-items-center rounded-full bg-surface-2">
                      <Minus className="size-3.5" />
                    </button>
                    <span className="w-6 text-center text-[14px] font-bold tabular">{it.cant}</span>
                    <button type="button" aria-label={`Más ${it.desc}`} onClick={() => cambiarCantidad(p.id, index, it.cant + 1)} className="grid size-8 cursor-pointer place-items-center rounded-full bg-surface-2">
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                ) : (
                  <span className="text-[13px] text-muted tabular">× {it.cant}</span>
                )}
                <span className="w-24 text-right text-[14px] font-bold tabular">{formatARS(it.cant * it.precio)}</span>
              </li>
            )
          })}
        </ul>
      </div>
    ) : null

  return (
    <Screen>
      <ScreenHeader back title={`Presupuesto N° ${p.numero}`} />
      <div className="flex flex-col gap-4 px-4">
        <div>
          <h2 className="text-[19px] leading-snug font-extrabold">{p.titulo}</h2>
          <p className="mt-0.5 text-[13.5px] text-muted">
            {cliente?.nombre} · {direccionCompleta(v)}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Badge tone={ESTADO_TONE[p.estado]}>{ESTADOS_PRESUPUESTO[p.estado]}</Badge>
            <Badge>
              {fmtFecha(p.fecha)} · válido hasta {fmtFecha(addDays(p.fecha, p.validezDias))}
            </Badge>
          </div>
        </div>
        {grupo('Mano de obra', mano)}
        {grupo('Materiales', materiales)}
        {editable && (
          <button type="button" onClick={() => setAgregar(true)} className="flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-dashed border-line py-3 text-[14px] font-bold hover:border-grafito-3">
            <Plus className="size-4" aria-hidden /> Agregar ítem
          </button>
        )}
        <div className="flex items-baseline justify-between rounded-2xl bg-grafito px-4 py-3 text-white">
          <span className="text-[14px] font-semibold text-white/75">Total</span>
          <span className="font-display text-[24px] tabular text-gas">{formatARS(totalPresupuesto(p.items))}</span>
        </div>
        <a href={`/imprimir/presupuesto/${p.id}`} target="_blank" rel="noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-line bg-surface text-[15px] font-bold">
          <Printer className="size-5" aria-hidden /> Imprimir o guardar en PDF
        </a>
        {p.estado === 'borrador' && (
          <Button variant="gas" block onClick={() => cambiarEstadoPresupuesto(p.id, 'enviado')}>
            Marcar como enviado
          </Button>
        )}
        {p.estado === 'enviado' && (
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={() => cambiarEstadoPresupuesto(p.id, 'rechazado')}>
              Lo rechazó
            </Button>
            <Button variant="gas" onClick={() => cambiarEstadoPresupuesto(p.id, 'aceptado')}>
              Lo aceptó
            </Button>
          </div>
        )}
        <p className="text-[12px] leading-snug text-muted">Precios de ejemplo. Con la inflación, el presupuesto lleva validez en días.</p>
      </div>
      <AgregarSheet id={p.id} open={agregar} onClose={() => setAgregar(false)} />
    </Screen>
  )
}
