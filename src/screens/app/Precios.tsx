import { useState } from 'react'
import { ExternalLink, Pencil, RotateCcw } from 'lucide-react'
import { GRUPOS_PRECIO } from '@/data/catalogo'
import { PRECIOS_REF, type GrupoPrecio } from '@/data/precios'
import { cn, formatARS, normalize } from '@/lib/utils'
import { actualizarItemPropio, ajustarGrupo, setPrecioPropio, toast, volverAReferencia } from '@/state/actions'
import { useDemo } from '@/state/store'
import { listaPrecios, type ItemPrecio } from '@/state/selectors'
import { Screen, ScreenHeader } from '@/components/app/layout'
import { Button } from '@/components/ui/button'
import { Sheet } from '@/components/ui/overlay'
import { Badge, Chips, Field, inputClass } from '@/components/ui/primitives'

const GRUPOS = Object.keys(GRUPOS_PRECIO) as GrupoPrecio[]

function EditarSheet({ item, onClose }: { item?: ItemPrecio; onClose: () => void }) {
  const [valor, setValor] = useState(item ? String(item.precio) : '')
  const esTuyo = item?.fuente === 'Tuyo'
  return (
    <Sheet open={!!item} onClose={onClose} title="Cambiar precio">
      {item && (
        <div className="flex flex-col gap-4">
          <div>
            <p className="text-[15px] font-bold">{item.desc}</p>
            <p className="text-[12.5px] text-muted">{esTuyo ? 'Ítem tuyo' : `Referencia: ${formatARS(item.referencia ?? item.precio)} · ${item.fuente}`}</p>
          </div>
          <Field label={`Tu precio por ${item.unidad}`}>
            <input className={inputClass} inputMode="numeric" value={valor} onChange={(e) => setValor(e.target.value.replace(/\D/g, ''))} autoFocus />
          </Field>
          <Button
            variant="gas"
            block
            disabled={!valor}
            onClick={() => {
              if (esTuyo) actualizarItemPropio(item.id, Number(valor))
              else setPrecioPropio(item.id, Number(valor))
              toast('Precio guardado. Los presupuestos ya hechos no cambian.', 'ok')
              onClose()
            }}
          >
            Guardar
          </Button>
          {item.propio && !esTuyo && (
            <button
              type="button"
              onClick={() => {
                volverAReferencia([item.id])
                onClose()
              }}
              className="flex cursor-pointer items-center justify-center gap-1.5 text-[13.5px] font-semibold text-grafito-3"
            >
              <RotateCcw className="size-4" aria-hidden /> Volver al de referencia ({formatARS(item.referencia!)})
            </button>
          )}
          {item.url && (
            <a href={item.url} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 text-[13px] font-semibold text-muted underline-offset-2 hover:underline">
              <ExternalLink className="size-3.5" aria-hidden /> Ver de dónde sale
            </a>
          )}
        </div>
      )}
    </Sheet>
  )
}

/** Mis precios: los de referencia (con origen y fecha) y los tuyos encima. Se cambian de a uno o por grupo en %. */
export function Precios() {
  const lista = useDemo(listaPrecios)
  const [grupo, setGrupo] = useState<GrupoPrecio>('mano')
  const [q, setQ] = useState('')
  const [pct, setPct] = useState('')
  const [editar, setEditar] = useState<string | null>(null)
  const items = lista.filter((x) => x.grupo === grupo && normalize(x.desc).includes(normalize(q.trim())))
  const categorias = [...new Set(items.map((x) => x.categoria))]
  const propios = lista.filter((x) => x.grupo === grupo && x.propio && x.fuente !== 'Tuyo')
  const n = Number(pct.replace(',', '.'))
  return (
    <Screen>
      <ScreenHeader back title="Mis precios" />
      <div className="flex flex-col gap-4 px-4">
        <p className="text-[13.5px] leading-snug text-muted">
          Cada precio dice de dónde sale. Cambialo por el tuyo, o subí o bajá un grupo entero. Los presupuestos ya hechos no cambian: se actualizan a mano.
        </p>
        <Chips label="Grupo" options={GRUPOS.map((g) => GRUPOS_PRECIO[g])} value={GRUPOS_PRECIO[grupo]} onChange={(l) => setGrupo(GRUPOS.find((g) => GRUPOS_PRECIO[g] === l)!)} />

        <div className="rounded-2xl border border-line bg-surface p-3">
          <p className="text-[14px] font-bold">Ajustar todo {GRUPOS_PRECIO[grupo].toLowerCase()}</p>
          <div className="mt-2 flex gap-2">
            <label className="flex h-11 flex-1 items-center rounded-xl border border-line px-3 focus-within:border-grafito">
              <input className="min-w-0 flex-1 bg-transparent text-[16px] outline-none" inputMode="decimal" value={pct} onChange={(e) => setPct(e.target.value.replace(/[^\d,.-]/g, ''))} placeholder="Ej: 12 o -5" aria-label="Porcentaje" />
              <span className="text-muted">%</span>
            </label>
            <Button
              variant="primary"
              className="h-11"
              disabled={!n}
              onClick={() => {
                ajustarGrupo(grupo, n)
                toast(`${GRUPOS_PRECIO[grupo]}: ${n > 0 ? '+' : ''}${n} % aplicado`, 'ok')
                setPct('')
              }}
            >
              Aplicar
            </Button>
          </div>
          {propios.length > 0 && (
            <button type="button" onClick={() => volverAReferencia(propios.map((x) => x.id))} className="mt-2 flex cursor-pointer items-center gap-1.5 text-[13px] font-semibold text-grafito-3">
              <RotateCcw className="size-3.5" aria-hidden /> Volver todo el grupo a los de referencia ({propios.length} cambiado{propios.length > 1 ? 's' : ''})
            </button>
          )}
        </div>

        <input type="search" className={cn(inputClass, 'h-11')} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar…" aria-label="Buscar precio" />

        {categorias.map((c) => (
          <section key={c}>
            <p className="mb-1 px-1 text-[12px] font-extrabold tracking-[0.08em] text-muted uppercase">{c}</p>
            <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-surface">
              {items
                .filter((x) => x.categoria === c)
                .map((it) => (
                  <li key={it.id}>
                    <button type="button" onClick={() => setEditar(it.id)} className="flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 text-left press-row">
                      <span className="min-w-0 flex-1">
                        <span className="block text-[14px] font-semibold">{it.desc}</span>
                        <span className="block truncate text-[11.5px] text-muted">{it.propio ? (it.fuente === 'Tuyo' ? 'Ítem tuyo' : `Referencia ${formatARS(it.referencia!)}`) : it.fuente}</span>
                      </span>
                      <span className="text-right">
                        <span className="block text-[14px] font-bold whitespace-nowrap tabular">{formatARS(it.precio)}</span>
                        <span className="text-[11.5px] text-muted">/ {it.unidad}</span>
                      </span>
                      {it.propio ? <Badge tone="gas">Tuyo</Badge> : <Pencil className="size-4 shrink-0 text-muted" aria-hidden />}
                    </button>
                  </li>
                ))}
            </ul>
          </section>
        ))}
        {!items.length && <p className="py-4 text-center text-[14px] text-muted">Nada con "{q}".</p>}
        <p className="text-[12px] leading-snug text-muted">
          Referencias consultadas el 14/12/2026 ({PRECIOS_REF.length} ítems). Mano de obra: Círculo Argentino de Gasistas y Plomeros (AMBA) y servicios de Easy Córdoba. Materiales: vendedores de Córdoba (Insacor, Raful, Easy) o tiendas online. Mercado
          Libre no se pudo consultar y los corralones de Villa María no publican precios.
        </p>
      </div>
      <EditarSheet key={editar ?? ''} item={lista.find((x) => x.id === editar)} onClose={() => setEditar(null)} />
    </Screen>
  )
}
