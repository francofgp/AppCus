import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Calculator, ChevronRight, ImageDown, Minus, PackageCheck, Plus, Printer, Trash2 } from 'lucide-react'
import { ACCESORIOS, SISTEMAS } from '@/data/catalogo'
import { YO } from '@/data/seed'
import type { Calculo, SistemaCanio, TramoCalculo } from '@/data/types'
import { fmtFecha } from '@/lib/dates'
import { descargarPedidoPng } from '@/lib/pedidoPng'
import { cn } from '@/lib/utils'
import { cargarCalculoEnTrabajo, crearCalculo, toast, updateCalculo } from '@/state/actions'
import { useDemo } from '@/state/store'
import { totalesCalculo } from '@/state/selectors'
import { Screen, ScreenHeader } from '@/components/app/layout'
import { Button } from '@/components/ui/button'
import { Badge, Chips, SectionTitle, inputClass } from '@/components/ui/primitives'

const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
/** La letra que sigue a la última usada (E → F); si no hay, la primera libre. Nunca repite: es la key del tramo. */
const siguienteLetra = (usadas: string[]) => {
  const max = Math.max(-1, ...usadas.map((l) => LETRAS.indexOf(l)))
  const sig = LETRAS[max + 1]
  return sig && !usadas.includes(sig) ? sig : ([...LETRAS].find((l) => !usadas.includes(l)) ?? '?')
}
const CORTO: Record<string, string> = { 'Llave de paso': 'Llave', 'Transición a rosca': 'Transición' }

const aTexto = (n: number) => (n ? String(n).replace('.', ',') : '')

/** "3,5" → 3.5. Acepta coma o punto y descarta lo que no sea número. */
const aNumero = (s: string) => {
  const limpio = s.replace(/\./g, ',').replace(/[^\d,]/g, '')
  const [ent, ...dec] = limpio.split(',')
  return Number(`${ent || '0'}.${dec.join('') || '0'}`) || 0
}

/** El texto se guarda tal cual mientras se escribe ("3," es válido a medio camino); el número va aparte. */
function LargoInput({ value, letra, onChange }: { value: number; letra: string; onChange: (n: number) => void }) {
  const [texto, setTexto] = useState(() => aTexto(value))
  const [ultimo, setUltimo] = useState(value)
  if (value !== ultimo) {
    setUltimo(value)
    if (aNumero(texto) !== value) setTexto(aTexto(value))
  }
  return (
    <input
      className={cn(inputClass, 'h-10 w-24 text-right tabular')}
      inputMode="decimal"
      value={texto}
      placeholder="0"
      onChange={(e) => {
        const t = e.target.value.replace(/\./g, ',').replace(/[^\d,]/g, '')
        setTexto(t)
        const n = aNumero(t)
        setUltimo(n)
        onChange(n)
      }}
      onBlur={() => setTexto(aTexto(aNumero(texto)))}
      aria-label={`Largo del tramo ${letra} en metros`}
    />
  )
}

function Stepper({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  return (
    <div className="flex items-center justify-between gap-1 rounded-xl bg-surface-2 py-1 pr-1 pl-2.5">
      <span className="text-[13px] font-semibold whitespace-nowrap" title={label}>
        {CORTO[label] ?? label}
      </span>
      <span className="flex items-center gap-0.5">
        <button type="button" aria-label={`Menos ${label}`} disabled={!value} onClick={() => onChange(value - 1)} className="grid size-7 cursor-pointer place-items-center rounded-full bg-surface disabled:opacity-40">
          <Minus className="size-3.5" />
        </button>
        <span className="w-5 text-center text-[14px] font-bold tabular">{value}</span>
        <button type="button" aria-label={`Más ${label}`} onClick={() => onChange(value + 1)} className="grid size-7 cursor-pointer place-items-center rounded-full bg-gas text-grafito">
          <Plus className="size-3.5" />
        </button>
      </span>
    </div>
  )
}

function Editor({ c }: { c: Calculo }) {
  const yo = useDemo((s) => s.personas.find((p) => p.id === YO)!)
  const trabajo = useDemo((s) => s.trabajos.find((t) => t.id === c.trabajoId))
  const { canios, accesorios } = totalesCalculo(c)
  const diametros = SISTEMAS[c.sistema].diametros
  const setTramo = (i: number, fn: (t: TramoCalculo) => TramoCalculo) => updateCalculo(c.id, (x) => ({ ...x, tramos: x.tramos.map((t, j) => (j === i ? fn(t) : t)) }))
  const setSistema = (sistema: SistemaCanio) =>
    updateCalculo(c.id, (x) => ({ ...x, sistema, tramos: x.tramos.map((t) => ({ ...t, diametro: SISTEMAS[sistema].diametros.includes(t.diametro) ? t.diametro : SISTEMAS[sistema].diametros[0] })) }))

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-[19px] leading-snug font-extrabold">{c.titulo}</h2>
        <p className="text-[13px] text-muted">{fmtFecha(c.fecha)}</p>
      </div>
      <p className="flex gap-2.5 rounded-2xl bg-gas-soft p-3 text-[13px] leading-snug">
        <Calculator className="mt-0.5 size-5 shrink-0" aria-hidden />
        <span>
          <b>Cálculo de diámetros: con tu planilla.</b> Hoy elegís el diámetro de cada tramo a mano. Cuando subas tu Excel con los tres sistemas de termofusión y el epoxi, la app lo calcula sola con los largos y los accesorios.
        </span>
      </p>
      <div>
        <SectionTitle>Sistema</SectionTitle>
        <Chips label="Sistema" options={Object.keys(SISTEMAS) as SistemaCanio[]} value={c.sistema} onChange={setSistema} />
        {SISTEMAS[c.sistema].aDefinir && <p className="mt-1.5 px-1 text-[12.5px] text-muted">El tercer sistema de termofusión está a definir con Cuscus.</p>}
      </div>

      <section>
        <SectionTitle>Tramos</SectionTitle>
        <ol className="flex flex-col gap-3">
          {c.tramos.map((t, i) => (
            <li key={t.letra} className="rounded-2xl border border-line bg-surface p-3">
              <div className="flex items-center gap-2">
                <span className="grid size-8 place-items-center rounded-full border-2 border-plano text-[13px] font-extrabold text-plano">{t.letra}</span>
                <label className="flex flex-1 items-center gap-2">
                  <span className="text-[13px] font-bold text-grafito-3">Largo</span>
                  <LargoInput value={t.largo} letra={t.letra} onChange={(largo) => setTramo(i, (x) => ({ ...x, largo }))} />
                  <span className="text-[13px] text-muted">m</span>
                </label>
                {c.tramos.length > 1 && (
                  <button type="button" aria-label={`Quitar tramo ${t.letra}`} onClick={() => updateCalculo(c.id, (x) => ({ ...x, tramos: x.tramos.filter((_, j) => j !== i) }))} className="grid size-9 cursor-pointer place-items-center rounded-full text-muted hover:bg-surface-2">
                    <Trash2 className="size-4" />
                  </button>
                )}
              </div>
              <div className="mt-3">
                <Chips label={`Diámetro del tramo ${t.letra}`} options={diametros} value={t.diametro} onChange={(d) => setTramo(i, (x) => ({ ...x, diametro: d }))} />
              </div>
              <div className="@container mt-3">
                <div className="grid grid-cols-1 gap-1.5 @[22rem]:grid-cols-2">
                {ACCESORIOS.map((a) => (
                  <Stepper key={a} label={a} value={t.accesorios[a] ?? 0} onChange={(n) => setTramo(i, (x) => ({ ...x, accesorios: { ...x.accesorios, [a]: n } }))} />
                ))}
                </div>
              </div>
            </li>
          ))}
        </ol>
        <Button
          variant="outline"
          block
          className="mt-3"
          onClick={() =>
            updateCalculo(c.id, (x) => ({ ...x, tramos: [...x.tramos, { letra: siguienteLetra(x.tramos.map((t) => t.letra)), largo: 0, diametro: diametros[0], accesorios: {} }] }))
          }
        >
          <Plus className="size-4" aria-hidden /> Agregar tramo
        </Button>
      </section>

      <section>
        <SectionTitle>Lista para el corralón</SectionTitle>
        {canios.length + accesorios.length ? (
          <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-surface">
            {[...canios, ...accesorios].map((f) => (
              <li key={f.desc} className="flex justify-between px-3 py-2.5 text-[14px]">
                <span>{f.desc}</span>
                <b className="tabular">
                  {String(f.cant).replace('.', ',')} {f.unidad}
                </b>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-dashed border-line px-3 py-4 text-[14px] text-muted">Cargá el largo y los accesorios de cada tramo.</p>
        )}
      </section>

      <div className="grid grid-cols-2 gap-2">
        <a href={`/imprimir/pedido/${c.id}`} target="_blank" rel="noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-line bg-surface text-[14px] font-bold">
          <Printer className="size-4" aria-hidden /> PDF
        </a>
        <button type="button" onClick={() => descargarPedidoPng(c, yo.nombre)} className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-line bg-surface text-[14px] font-bold">
          <ImageDown className="size-4" aria-hidden /> Imagen
        </button>
      </div>
      {trabajo && (
        <Button
          variant="gas"
          size="lg"
          block
          onClick={() => {
            const n = cargarCalculoEnTrabajo(c.id, trabajo.id)
            toast(n ? `Se sumaron ${n} ítems a los materiales del trabajo (lo que ya estaba queda)` : 'El cálculo no tiene materiales todavía', 'ok')
          }}
        >
          <PackageCheck className="size-5" aria-hidden /> Sumar al trabajo
        </Button>
      )}
      <p className="text-[12px] leading-snug text-muted">Sin precios: es para pedirle cotización a la tienda. Los diámetros y accesorios son de ejemplo.</p>
    </div>
  )
}

export function Calculadora() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const calculos = useDemo((s) => s.calculos)
  const trabajoId = params.get('trabajo') ?? undefined
  const trabajo = useDemo((s) => s.trabajos.find((t) => t.id === trabajoId))
  const actual = calculos.find((c) => c.id === params.get('id')) ?? (trabajoId ? calculos.find((c) => c.trabajoId === trabajoId) : undefined)

  const nuevo = () => {
    const id = crearCalculo({ titulo: trabajo ? trabajo.titulo : `Cálculo ${calculos.length + 1}`, sistema: 'Sigas', trabajoId })
    setParams({ id, ...(trabajoId ? { trabajo: trabajoId } : {}) }, { replace: true })
  }

  return (
    <Screen>
      <ScreenHeader back={() => (actual && !trabajoId ? setParams({}) : navigate(-1))} title="Calculadora y pedido" />
      <div className="px-4">
        {actual ? (
          <Editor c={actual} />
        ) : (
          <div className="flex flex-col gap-4">
            <p className="text-[14px] text-muted">Cargá los tramos con su largo, diámetro y accesorios (codos, cuplas, tes…). La app suma todo y arma el pedido para mandar a la tienda.</p>
            <Button variant="gas" size="lg" block onClick={nuevo}>
              <Plus className="size-5" aria-hidden /> {trabajo ? 'Calcular para este trabajo' : 'Nuevo cálculo'}
            </Button>
            {calculos.length > 0 && (
              <section>
                <SectionTitle>Cálculos guardados</SectionTitle>
                <ul className="flex flex-col gap-2">
                  {calculos.map((c) => (
                    <li key={c.id}>
                      <Link to={`/app/calculadora?id=${c.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 press-card">
                        <Calculator className="size-5 shrink-0 text-muted" aria-hidden />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[14px] font-bold">{c.titulo}</span>
                          <span className="text-[12.5px] text-muted">
                            {c.sistema} · {c.tramos.length} tramo{c.tramos.length > 1 ? 's' : ''} · {fmtFecha(c.fecha)}
                          </span>
                        </span>
                        <Badge>{totalesCalculo(c).accesorios.reduce((n, a) => n + a.cant, 0)} acc.</Badge>
                        <ChevronRight className="size-4 text-muted" aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </div>
    </Screen>
  )
}
