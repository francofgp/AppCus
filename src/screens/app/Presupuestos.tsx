import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router'
import { AlertTriangle, ArrowRight, Building2, ChevronDown, ChevronRight, ClipboardList, History, Minus, Percent, Plus, Printer, Receipt, RefreshCw, Tags, UserRound, Wrench } from 'lucide-react'
import { CATEGORIA_PROPIA, ESTADOS_PRESUPUESTO, SISTEMAS, SISTEMAS_PRESUPUESTO } from '@/data/catalogo'
import type { GrupoPrecio } from '@/data/precios'
import type { EstadoPresupuesto, Presupuesto as TPresupuesto, SistemaPresupuesto, TipoId } from '@/data/types'
import { addDays, fmtFecha, today } from '@/lib/dates'
import { cn, formatARS, normalize } from '@/lib/utils'
import { actualizarPrecios, agregarItem, cambiarCantidad, cambiarEstadoPresupuesto, crearItemPropio, crearPresupuesto, revisarPresupuesto, toast, updatePresupuesto } from '@/state/actions'
import { useDemo } from '@/state/store'
import { clienteDe, infoTipo, listaPrecios, lugarDe, persona, presupuestosVigentes, totalesPresupuesto, vinculosActuales, vivienda, type ItemPrecio } from '@/state/selectors'
import { Screen, ScreenHeader } from '@/components/app/layout'
import { Bloque, TipoChips, ViviendaPicker } from '@/components/bitacora/Selectores'
import { Button } from '@/components/ui/button'
import { Sheet } from '@/components/ui/overlay'
import { Badge, Chips, Field, SectionTitle, Switch, inputClass, type BadgeTone } from '@/components/ui/primitives'

const ESTADO_TONE: Record<EstadoPresupuesto, BadgeTone> = { borrador: 'neutral', enviado: 'info', aceptado: 'ok', rechazado: 'danger' }
const ESTADOS = Object.keys(ESTADOS_PRESUPUESTO) as EstadoPresupuesto[]

export function Presupuestos() {
  const s = useDemo((st) => st)
  const lista = presupuestosVigentes(s)
  return (
    <div>
      <ScreenHeader
        title="Presupuestos"
        right={
          <Link to="/app/presupuesto/nuevo" className="flex h-10 items-center gap-1.5 rounded-full bg-gas px-4 text-[14px] font-bold text-grafito">
            <Plus className="size-4" aria-hidden /> Nuevo
          </Link>
        }
      />
      <div className="px-4">
        <ul className="flex flex-col gap-2">
          {lista.map((p) => (
            <li key={p.id}>
              <Link to={`/app/presupuesto/${p.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 press-card">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2">
                  <Receipt className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14.5px] font-bold">{p.titulo}</p>
                  <p className="truncate text-[12.5px] text-muted">
                    N° {p.numero}
                    {p.revision > 1 && ` · rev. ${p.revision}`} · {clienteDe(s, p)} · {fmtFecha(p.fecha)}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    <Badge tone={ESTADO_TONE[p.estado]}>{ESTADOS_PRESUPUESTO[p.estado]}</Badge>
                    {!p.viviendaId && <Badge>Sin agendar</Badge>}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-[14.5px] font-bold tabular">{formatARS(totalesPresupuesto(p).total)}</span>
                  <ChevronRight className="size-4 text-muted" aria-hidden />
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/app/precios" className="mt-4 flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 press-card">
          <Tags className="size-5 shrink-0" aria-hidden />
          <span className="flex-1">
            <span className="block text-[14px] font-bold">Mis precios</span>
            <span className="block text-[12.5px] text-muted">Cambiá los de referencia por los tuyos, de a uno o por grupo.</span>
          </span>
          <ChevronRight className="size-4 text-muted" aria-hidden />
        </Link>
        <p className="mt-3 rounded-2xl bg-surface-2 p-3 text-[12.5px] leading-snug text-muted">
          Mano de obra de referencia: lista del Círculo Argentino de Gasistas y Plomeros (AMBA). En Córdoba suele cobrarse menos: cargá tus precios. Materiales: vendedores de Córdoba y tiendas online, diciembre de 2026.
        </p>
      </div>
    </div>
  )
}

export function NuevoPresupuesto() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [para, setPara] = useState<'vivienda' | 'persona'>('vivienda')
  const [viviendaId, setViviendaId] = useState(params.get('vivienda') ?? '')
  const vinculados = useDemo((s) => vinculosActuales(s.vinculos, viviendaId).map((l) => ({ id: l.personaId, nombre: persona(s, l.personaId)?.nombre ?? '?' })))
  const [clienteId, setClienteId] = useState<string>()
  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [direccion, setDireccion] = useState('')
  const [tipo, setTipo] = useState<TipoId>('reparacion')
  const [sistema, setSistema] = useState<SistemaPresupuesto>('Sigas')
  const [titulo, setTitulo] = useState('')
  const cliente = clienteId ?? vinculados[0]?.id
  const listo = para === 'vivienda' ? !!viviendaId : !!nombre.trim()

  const crear = () => {
    const id = crearPresupuesto({
      viviendaId: para === 'vivienda' ? viviendaId : undefined,
      clienteId: para === 'vivienda' ? cliente : undefined,
      clienteSuelto: para === 'persona' ? { nombre: nombre.trim(), telefono: telefono.trim() || undefined, direccion: direccion.trim() || undefined } : undefined,
      titulo: titulo.trim() || infoTipo(tipo).label,
      tipo,
      sistema,
      trabajoId: params.get('trabajo') ?? undefined,
    })
    navigate(`/app/presupuesto/${id}`, { replace: true })
  }

  return (
    <Screen alta>
      <ScreenHeader back title="Nuevo presupuesto" />
      <div className="flex flex-col gap-5 px-4">
        <Bloque label="¿Para quién es?">
          <div role="radiogroup" aria-label="Para quién es" className="grid grid-cols-2 gap-2">
            {[
              { v: 'vivienda' as const, icon: Building2, t: 'Vivienda guardada', d: 'De tu lista' },
              { v: 'persona' as const, icon: UserRound, t: 'Una persona', d: 'Sin agendarla' },
            ].map((o) => (
              <button
                key={o.v}
                type="button"
                role="radio"
                aria-checked={para === o.v}
                onClick={() => setPara(o.v)}
                className={cn('flex cursor-pointer flex-col items-start gap-1 rounded-2xl border p-3 text-left', para === o.v ? 'border-grafito bg-grafito text-white' : 'border-line bg-surface')}
              >
                <o.icon className={cn('size-5', para === o.v ? 'text-gas' : 'text-muted')} aria-hidden />
                <span className="text-[14px] font-bold">{o.t}</span>
                <span className={cn('text-[12px]', para === o.v ? 'text-white/70' : 'text-muted')}>{o.d}</span>
              </button>
            ))}
          </div>
        </Bloque>

        {para === 'vivienda' ? (
          <>
            <ViviendaPicker value={viviendaId} onChange={setViviendaId} volver="/app/presupuesto/nuevo" />
            {vinculados.length > 0 && (
              <Bloque label="Cliente">
                <Chips label="Cliente" options={vinculados.map((x) => x.nombre)} value={vinculados.find((x) => x.id === cliente)?.nombre} onChange={(n) => setClienteId(vinculados.find((x) => x.nombre === n)?.id)} />
              </Bloque>
            )}
          </>
        ) : (
          <>
            <Field label="Nombre">
              <input className={inputClass} value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre y apellido" />
            </Field>
            <Field label="Teléfono" hint="Opcional">
              <input className={inputClass} inputMode="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="353 …" />
            </Field>
            <Field label="Dirección" hint="Opcional. No queda como vivienda: si acepta, la guardás con un toque.">
              <input className={inputClass} value={direccion} onChange={(e) => setDireccion(e.target.value)} placeholder="Calle y número" />
            </Field>
          </>
        )}

        <Bloque label="¿De qué es?">
          <TipoChips value={tipo} onChange={setTipo} />
        </Bloque>

        <Bloque label="Accesorios" hint="La marca de la cañería. Se puede cambiar después.">
          <Chips label="Marca de los accesorios" options={SISTEMAS_PRESUPUESTO} value={sistema} onChange={setSistema} />
          <p className="mt-1 px-1 text-[12px] text-muted">{SISTEMAS[sistema].texto}</p>
        </Bloque>

        <Field label="Título" hint="Opcional">
          <input className={inputClass} value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder={infoTipo(tipo).label} />
        </Field>

        <Button variant="gas" size="lg" block disabled={!listo} onClick={crear}>
          {listo ? 'Armar el presupuesto' : para === 'vivienda' ? 'Elegí la vivienda' : 'Falta el nombre'}
        </Button>
      </div>
    </Screen>
  )
}

/** Mano de obra por categoría (desplegable), materiales de la marca elegida y artefactos. */
function AgregarSheet({ p, open, onClose }: { p: TPresupuesto; open: boolean; onClose: () => void }) {
  const lista = useDemo(listaPrecios)
  const [tab, setTab] = useState<'mano' | 'material' | 'artefactos'>('mano')
  const [q, setQ] = useState('')
  const [propio, setPropio] = useState({ desc: '', unidad: 'u', precio: '' })
  const grupo: GrupoPrecio = tab === 'mano' ? 'mano' : tab === 'material' ? p.sistema : 'artefactos'
  const items = lista.filter((x) => x.grupo === grupo && normalize(x.desc).includes(normalize(q.trim())))
  const categorias = [...new Set(items.map((x) => x.categoria))]
  const agregar = (it: ItemPrecio) => {
    agregarItem(p.id, { ref: it.id, desc: it.desc, cant: 1, unidad: it.unidad, precio: it.precio, tipo: tab === 'mano' ? 'mano' : 'material' })
    toast(`Agregado: ${it.desc}`, 'ok')
  }
  const fila = (it: ItemPrecio) => (
    <li key={it.id}>
      <button type="button" onClick={() => agregar(it)} className="flex w-full cursor-pointer items-center gap-3 py-2.5 text-left press-row">
        <span className="min-w-0 flex-1">
          <span className="block text-[14px] font-semibold">{it.desc}</span>
          <span className="block truncate text-[11.5px] text-muted">{it.propio ? (it.fuente === 'Tuyo' ? 'Tuyo' : 'Tu precio') : it.fuente}</span>
        </span>
        <span className="text-[13px] whitespace-nowrap text-muted tabular">
          {formatARS(it.precio)} / {it.unidad}
        </span>
        <Plus className="size-4 shrink-0 text-grafito" aria-hidden />
      </button>
    </li>
  )
  return (
    <Sheet open={open} onClose={onClose} title="Agregar ítem">
      <div className="mb-3 grid grid-cols-3 rounded-xl bg-surface-2 p-1 text-[13px] font-bold">
        {(['mano', 'material', 'artefactos'] as const).map((t) => (
          <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)} className={cn('cursor-pointer rounded-lg px-2 py-1.5', tab === t ? 'bg-surface shadow-sm' : 'text-muted')}>
            {t === 'mano' ? 'Mano de obra' : t === 'material' ? p.sistema : 'Artefactos'}
          </button>
        ))}
      </div>
      <input type="search" className={cn(inputClass, 'mb-2 h-11')} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar…" aria-label="Buscar ítem" />
      {tab === 'mano' ? (
        <div className="flex flex-col gap-1.5">
          {categorias.map((c) => (
            <details key={c} open={!!q || c === CATEGORIA_PROPIA} className="group rounded-2xl border border-line bg-surface px-3">
              <summary className="flex cursor-pointer list-none items-center gap-2 py-3 text-[14px] font-bold [&::-webkit-details-marker]:hidden">
                <Wrench className="size-4 text-muted" aria-hidden />
                <span className="flex-1">{c}</span>
                <span className="text-[12px] font-semibold text-muted">{items.filter((x) => x.categoria === c).length}</span>
                <ChevronDown className="size-4 text-muted transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <ul className="-mt-1 flex flex-col divide-y divide-line pb-1">{items.filter((x) => x.categoria === c).map(fila)}</ul>
            </details>
          ))}
          <div className="mt-2 rounded-2xl border border-dashed border-line p-3">
            <p className="text-[13.5px] font-bold">Agregar un ítem tuyo</p>
            <p className="text-[12px] text-muted">Queda en tu lista, en "{CATEGORIA_PROPIA}".</p>
            <input className={cn(inputClass, 'mt-2 h-11')} value={propio.desc} onChange={(e) => setPropio({ ...propio, desc: e.target.value })} placeholder="Ej: Instalación de anafe con horno" aria-label="Descripción del ítem" />
            <div className="mt-2 grid grid-cols-[1fr_6rem] gap-2">
              <input className={cn(inputClass, 'h-11')} inputMode="numeric" value={propio.precio} onChange={(e) => setPropio({ ...propio, precio: e.target.value.replace(/\D/g, '') })} placeholder="Precio $" aria-label="Precio" />
              <select className={cn(inputClass, 'h-11')} value={propio.unidad} onChange={(e) => setPropio({ ...propio, unidad: e.target.value })} aria-label="Unidad">
                {['u', 'boca', 'm', 'visita', 'hora'].map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </div>
            <Button
              variant="outline"
              block
              className="mt-2 h-11"
              disabled={!propio.desc.trim() || !propio.precio}
              onClick={() => {
                const it = { categoria: CATEGORIA_PROPIA, desc: propio.desc.trim(), unidad: propio.unidad, precio: Number(propio.precio) }
                const id = crearItemPropio(it)
                agregarItem(p.id, { ref: id, desc: it.desc, cant: 1, unidad: it.unidad, precio: it.precio, tipo: 'mano' })
                toast('Guardado en tu lista y agregado', 'ok')
                setPropio({ desc: '', unidad: 'u', precio: '' })
              }}
            >
              <Plus className="size-4" aria-hidden /> Guardar y agregar
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {categorias.map((c) => (
            <div key={c}>
              <p className="px-1 pt-1 text-[12px] font-extrabold tracking-[0.08em] text-muted uppercase">{c}</p>
              <ul className="flex flex-col divide-y divide-line">{items.filter((x) => x.categoria === c).map(fila)}</ul>
            </div>
          ))}
          {!items.length && <p className="py-4 text-center text-[14px] text-muted">Nada con "{q}".</p>}
          {tab === 'material' && p.sistema === 'Genérico' && <p className="text-[12px] text-muted">Genérico: la tienda publica el precio "desde" (la medida más chica). Ajustalo en Mis precios.</p>}
        </div>
      )}
    </Sheet>
  )
}

function DescuentoSheet({ p, open, onClose }: { p: TPresupuesto; open: boolean; onClose: () => void }) {
  const [modo, setModo] = useState<'%' | '$'>(p.descuento?.modo ?? '%')
  const [valor, setValor] = useState(p.descuento ? String(p.descuento.valor) : '')
  const n = Number(valor) || 0
  return (
    <Sheet open={open} onClose={onClose} title="Descuento">
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 rounded-xl bg-surface-2 p-1 text-[14px] font-bold">
          {(['%', '$'] as const).map((m) => (
            <button key={m} type="button" aria-pressed={modo === m} onClick={() => setModo(m)} className={cn('h-10 cursor-pointer rounded-lg', modo === m ? 'bg-surface shadow-sm' : 'text-muted')}>
              {m === '%' ? 'Porcentaje' : 'Pesos'}
            </button>
          ))}
        </div>
        <Field label={modo === '%' ? 'Cuánto por ciento' : 'Cuántos pesos'} hint="Sobre el total (sin los materiales si los compra el cliente).">
          <input className={inputClass} inputMode="numeric" value={valor} onChange={(e) => setValor(e.target.value.replace(/\D/g, ''))} placeholder={modo === '%' ? '10' : '20000'} />
        </Field>
        <Button
          variant="gas"
          block
          disabled={!n || (modo === '%' && n > 100)}
          onClick={() => {
            updatePresupuesto(p.id, (x) => ({ ...x, descuento: { modo, valor: n } }))
            onClose()
          }}
        >
          Aplicar descuento
        </Button>
        {p.descuento && (
          <button
            type="button"
            onClick={() => {
              updatePresupuesto(p.id, (x) => ({ ...x, descuento: undefined }))
              onClose()
            }}
            className="cursor-pointer text-[13px] font-semibold text-danger"
          >
            Sacar el descuento
          </button>
        )}
      </div>
    </Sheet>
  )
}

export function Presupuesto() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const s = useDemo((st) => st)
  const p = s.presupuestos.find((x) => x.id === id)
  const [sheet, setSheet] = useState<'agregar' | 'descuento' | null>(null)
  if (!p) return <Navigate to="/app/presupuestos" replace />
  const v = vivienda(s, p.viviendaId)
  const tot = totalesPresupuesto(p)
  const ultima = !p.siguienteId
  const editable = ultima && p.estado === 'borrador'
  const vencido = addDays(p.fecha, p.validezDias) < today()
  const mano = p.items.filter((i) => i.tipo === 'mano')
  const materiales = p.items.filter((i) => i.tipo === 'material')

  const grupo = (titulo: string, list: typeof p.items, sinPrecio = false) => (
    <div>
      <p className="mb-1 px-1 text-[12px] font-extrabold tracking-[0.08em] text-muted uppercase">{titulo}</p>
      {list.length ? (
        <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-surface">
          {list.map((it) => {
            const index = p.items.indexOf(it)
            return (
              <li key={`${it.desc}-${index}`} className="flex items-center gap-2 px-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold">{it.desc}</p>
                  {!sinPrecio && (
                    <p className="text-[12px] text-muted tabular">
                      {formatARS(it.precio)} / {it.unidad}
                    </p>
                  )}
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
                  <span className="text-[13px] text-muted tabular">
                    × {it.cant} {sinPrecio && it.unidad}
                  </span>
                )}
                {!sinPrecio && <span className="w-24 text-right text-[14px] font-bold tabular">{formatARS(it.cant * it.precio)}</span>}
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="rounded-2xl border border-dashed border-line px-3 py-3 text-[13.5px] text-muted">Sin ítems.</p>
      )}
    </div>
  )

  return (
    <Screen>
      <ScreenHeader back title={`Presupuesto N° ${p.numero}${p.revision > 1 ? ` · rev. ${p.revision}` : ''}`} />
      <div className="flex flex-col gap-4 px-4">
        <div>
          <h2 className="text-[19px] leading-snug font-extrabold">{p.titulo}</h2>
          <p className="mt-0.5 text-[13.5px] text-muted">
            {clienteDe(s, p)} · {lugarDe(s, p)}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Badge tone={ESTADO_TONE[p.estado]}>{ESTADOS_PRESUPUESTO[p.estado]}</Badge>
            <Badge>{infoTipo(p.tipo, s).label}</Badge>
            <Badge>
              {fmtFecha(p.fecha)} · válido hasta {fmtFecha(addDays(p.fecha, p.validezDias))}
            </Badge>
            {!v && <Badge tone="gas">Sin agendar</Badge>}
          </div>
        </div>

        {!ultima && (
          <Link to={`/app/presupuesto/${p.siguienteId}`} className="flex items-center gap-2 rounded-2xl bg-info-soft px-3 py-2.5 text-[13.5px] font-semibold text-info">
            <History className="size-4 shrink-0" aria-hidden />
            <span className="flex-1">Esta es la versión que recibió el cliente. Hay una revisión más nueva.</span>
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        )}
        {p.anteriorId && (
          <Link to={`/app/presupuesto/${p.anteriorId}`} className="flex items-center gap-2 px-1 text-[13px] font-semibold text-grafito-3 underline-offset-2 hover:underline">
            <History className="size-4" aria-hidden /> Ver la rev. {p.revision - 1} (lo que recibió el cliente)
          </Link>
        )}
        {ultima && vencido && p.estado !== 'aceptado' && (
          <p className="flex gap-2 rounded-2xl bg-warn-soft p-3 text-[13px] leading-snug text-warn">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>Pasó la validez. Los materiales en Córdoba suben cerca de 1,6 % por mes: actualizá los precios antes de volver a mandarlo.</span>
          </p>
        )}

        {editable && (
          <Bloque label="Accesorios">
            <Chips label="Marca de los accesorios" options={SISTEMAS_PRESUPUESTO} value={p.sistema} onChange={(sistema) => updatePresupuesto(p.id, (x) => ({ ...x, sistema }))} />
          </Bloque>
        )}

        {grupo('Mano de obra', mano)}
        {grupo(p.clienteCompraMateriales ? 'Materiales (los compra el cliente)' : `Materiales · ${p.sistema}`, materiales, p.clienteCompraMateriales)}

        {editable && (
          <button type="button" onClick={() => setSheet('agregar')} className="flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-dashed border-line py-3 text-[14px] font-bold hover:border-grafito-3">
            <Plus className="size-4" aria-hidden /> Agregar ítem
          </button>
        )}

        <label className={cn('flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-3', !editable && 'opacity-60')}>
          <span>
            <span className="block text-[14px] font-bold">El cliente compra los materiales</span>
            <span className="block text-[12.5px] text-muted">Van como lista sin precios y no suman al total.</span>
          </span>
          <Switch checked={p.clienteCompraMateriales} onChange={(on) => editable && updatePresupuesto(p.id, (x) => ({ ...x, clienteCompraMateriales: on }))} label="El cliente compra los materiales" />
        </label>

        <div className="rounded-2xl bg-grafito px-4 py-3 text-white">
          <dl className="flex flex-col gap-1 text-[13.5px] text-white/75">
            <div className="flex justify-between">
              <dt>Mano de obra</dt>
              <dd className="tabular">{formatARS(tot.mano)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Materiales</dt>
              <dd className="tabular">{p.clienteCompraMateriales ? 'los compra el cliente' : formatARS(tot.materiales)}</dd>
            </div>
            {p.descuento && (
              <div className="flex justify-between text-gas">
                <dt>Descuento{p.descuento.modo === '%' ? ` (${p.descuento.valor} %)` : ''}</dt>
                <dd className="tabular">− {formatARS(tot.descuento)}</dd>
              </div>
            )}
          </dl>
          <div className="mt-2 flex items-baseline justify-between border-t border-white/15 pt-2">
            <span className="text-[14px] font-semibold text-white/75">Total</span>
            <span className="font-display text-[24px] tabular text-gas">{formatARS(tot.total)}</span>
          </div>
        </div>
        {editable && (
          <button type="button" onClick={() => setSheet('descuento')} className="-mt-2 flex cursor-pointer items-center gap-1.5 px-1 text-[13.5px] font-bold text-grafito underline-offset-2 hover:underline">
            <Percent className="size-4" aria-hidden /> {p.descuento ? 'Cambiar el descuento' : 'Agregar un descuento'}
          </button>
        )}

        <div className="grid grid-cols-2 gap-2">
          <a href={`/imprimir/presupuesto/${p.id}`} target="_blank" rel="noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-line bg-surface text-[14px] font-bold">
            <Printer className="size-4" aria-hidden /> Imprimir
          </a>
          <a href={`/imprimir/presupuesto/${p.id}?materiales=1`} target="_blank" rel="noreferrer" aria-label="Lista de materiales sin precios" className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-line bg-surface text-[14px] font-bold">
            <ClipboardList className="size-4" aria-hidden /> Materiales
          </a>
        </div>

        {ultima &&
          (editable ? (
            <Button
              variant="outline"
              block
              onClick={() => {
                const n = actualizarPrecios(p.id)
                toast(n ? `Se actualizaron ${n} precio${n > 1 ? 's' : ''}` : 'Ya tiene los precios de hoy', 'ok')
              }}
            >
              <RefreshCw className="size-4" aria-hidden /> Actualizar precios a hoy
            </Button>
          ) : (
            <Button
              variant="outline"
              block
              onClick={() => {
                const nuevo = revisarPresupuesto(p.id)
                toast(`Rev. ${p.revision + 1} con los precios de hoy. La anterior queda como la recibió el cliente.`, 'ok')
                navigate(`/app/presupuesto/${nuevo}`)
              }}
            >
              <RefreshCw className="size-4" aria-hidden /> Modificar (hace una revisión con precios de hoy)
            </Button>
          ))}
        <Link to="/app/precios" className="-mt-1 flex items-center justify-center gap-1.5 text-[13px] font-bold text-grafito-3 underline-offset-2 hover:underline">
          <Tags className="size-4" aria-hidden /> Modificar precios
        </Link>

        {ultima && (
          <section>
            <SectionTitle>Estado</SectionTitle>
            <div role="radiogroup" aria-label="Estado del presupuesto" className="grid grid-cols-4 gap-1 rounded-2xl bg-surface-2 p-1 text-[12.5px] font-bold">
              {ESTADOS.map((e) => (
                <button key={e} type="button" role="radio" aria-checked={p.estado === e} onClick={() => cambiarEstadoPresupuesto(p.id, e)} className={cn('h-10 cursor-pointer rounded-xl', p.estado === e ? 'bg-surface shadow-sm' : 'text-muted')}>
                  {ESTADOS_PRESUPUESTO[e]}
                </button>
              ))}
            </div>
            <p className="mt-1.5 px-1 text-[12px] text-muted">Se puede cambiar cuando quieras. Al pasarlo a enviado deja de editarse: los cambios van en una revisión.</p>
            {p.historial.length > 0 && (
              <ol className="mt-2 flex flex-col gap-1 px-1 text-[12.5px] text-muted">
                {[...p.historial].reverse().map((h, i) => (
                  <li key={i}>
                    {fmtFecha(h.fecha)} · {ESTADOS_PRESUPUESTO[h.estado]}
                  </li>
                ))}
              </ol>
            )}
          </section>
        )}

        {ultima && p.estado === 'aceptado' &&
          (v ? (
            !p.trabajoId && (
              <Button variant="gas" size="lg" block onClick={() => navigate(`/app/nuevo?presupuesto=${p.id}&vivienda=${v.id}&tipo=${p.tipo}`)}>
                Convertir en trabajo
              </Button>
            )
          ) : (
            <Button variant="gas" size="lg" block onClick={() => navigate(`/app/vivienda/nueva?presupuesto=${p.id}`)}>
              <Building2 className="size-5" aria-hidden /> Guardar como vivienda
            </Button>
          ))}
        {p.trabajoId && (
          <Link to={`/app/trabajo/${p.trabajoId}`} className="flex items-center justify-center gap-1.5 text-[13.5px] font-bold text-grafito underline-offset-2 hover:underline">
            Ver el trabajo <ArrowRight className="size-4" aria-hidden />
          </Link>
        )}
        <p className="text-[12px] leading-snug text-muted">Precios de referencia de diciembre de 2026 (Círculo de Gasistas AMBA, vendedores de Córdoba y tiendas online), cada uno con su fuente en Mis precios.</p>
      </div>
      <AgregarSheet p={p} open={sheet === 'agregar'} onClose={() => setSheet(null)} />
      <DescuentoSheet key={`${p.id}-${sheet}`} p={p} open={sheet === 'descuento'} onClose={() => setSheet(null)} />
    </Screen>
  )
}

