import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowUpRight, LandPlot } from 'lucide-react'
import { fmtFecha, today } from '@/lib/dates'
import { registrarCatastro, toast } from '@/state/actions'
import { useDemo } from '@/state/store'
import { catastroDe, textoCatastro, vivienda } from '@/state/selectors'
import { Button } from '@/components/ui/button'
import { Sheet } from '@/components/ui/overlay'
import { Chips, Field, SectionTitle, inputClass } from '@/components/ui/primitives'

const MAPAS_CORDOBA = 'https://www.mapascordoba.gob.ar/'

function RegistrarSheet({ viviendaId, open, onClose }: { viviendaId: string; open: boolean; onClose: () => void }) {
  const viviendas = useDemo((s) => s.viviendas.filter((v) => v.id !== viviendaId))
  const [tipo, setTipo] = useState<string>('Subdivisión')
  const [fecha, setFecha] = useState(today())
  const [direccion, setDireccion] = useState('')
  const [otra, setOtra] = useState('')
  const sub = tipo === 'Subdivisión'
  return (
    <Sheet open={open} onClose={onClose} title="Subdivisión o unificación">
      <div className="flex flex-col gap-4">
        <Field label="Qué pasó con el lote">
          <Chips label="Tipo" options={['Subdivisión', 'Unificación']} value={tipo} onChange={setTipo} />
        </Field>
        {sub ? (
          <Field label="Dirección del lote nuevo" hint="Se crea como vivienda nueva y queda conectada con esta.">
            <input className={inputClass} value={direccion} onChange={(e) => setDireccion(e.target.value)} placeholder="Ej: Catamarca 2220" />
          </Field>
        ) : (
          <Field label="¿Con qué vivienda se unió?">
            <select className={inputClass} value={otra} onChange={(e) => setOtra(e.target.value)}>
              <option value="">Elegí una</option>
              {viviendas.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.direccion}
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field label="Fecha del plano de mensura">
          <input type="date" className={inputClass} value={fecha} max={today()} onChange={(e) => setFecha(e.target.value)} />
        </Field>
        <Button
          variant="gas"
          block
          disabled={sub ? !direccion.trim() : !otra}
          onClick={() => {
            registrarCatastro(sub ? 'subdivision' : 'unificacion', viviendaId, fecha, sub ? { direccion: direccion.trim() } : { viviendaId: otra })
            toast(sub ? 'Subdivisión registrada: el lote nuevo hereda la historia' : 'Unificación registrada', 'ok')
            setDireccion('')
            onClose()
          }}
        >
          Guardar
        </Button>
      </div>
    </Sheet>
  )
}

/** Nomenclatura catastral, link al Catastro Online y lotes que se dividieron o unieron. */
export function CatastroPanel({ viviendaId, hrefVivienda }: { viviendaId: string; hrefVivienda?: (id: string) => string }) {
  const s = useDemo((st) => st)
  const v = vivienda(s, viviendaId)
  const eventos = catastroDe(s, viviendaId)
  const [open, setOpen] = useState(false)
  if (!v) return null
  // Con 8 tramos, el último es la unidad de PH (DD-PP-LL-CC-SS-MMM-PPP-SSS).
  const tramos = v.nomenclatura?.split('-') ?? []
  const ph = tramos.length === 8 ? { parcela: tramos.slice(0, 7).join('-'), unidad: tramos[7] } : undefined
  return (
    <section>
      <SectionTitle
        action={
          <button type="button" onClick={() => setOpen(true)} className="cursor-pointer text-[13px] font-bold text-grafito underline-offset-2 hover:underline">
            Registrar cambio de lote
          </button>
        }
      >
        Catastro
      </SectionTitle>
      <div className="rounded-2xl border border-line bg-surface p-3">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-grafito-3">
            <LandPlot className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-bold text-muted uppercase">Nomenclatura catastral</p>
            <p className="font-mono text-[14px] font-semibold">{v.nomenclatura ?? 'Sin cargar'}</p>
          </div>
        </div>
        {ph && (
          <p className="mt-2.5 rounded-xl bg-surface-2 p-2.5 text-[13px] leading-snug text-grafito-3">
            Propiedad horizontal: la parcela <b className="font-mono">{ph.parcela}</b> es de todo el edificio y esta es la unidad <b className="font-mono">{ph.unidad}</b>. Las otras unidades del edificio comparten el lote.
          </p>
        )}
        <a href={MAPAS_CORDOBA} target="_blank" rel="noreferrer" className="mt-2.5 flex items-center gap-1 text-[13px] font-bold text-grafito underline underline-offset-2">
          Buscarla en Mapas Córdoba (Catastro Online) <ArrowUpRight className="size-3.5" aria-hidden />
        </a>
        {eventos.length > 0 && (
          <ul className="mt-3 flex flex-col gap-2 border-t border-line pt-3">
            {eventos.map((e) => {
              const otras = [...e.origen, ...e.destino].filter((id, i, arr) => id !== viviendaId && arr.indexOf(id) === i)
              return (
                <li key={e.id} className="text-[13.5px] leading-snug">
                  <b>{textoCatastro(s, e)}</b>
                  <span className="block text-muted">
                    {fmtFecha(e.fecha)}
                    {e.nota && ` · ${e.nota}`}
                  </span>
                  {hrefVivienda &&
                    otras.map((id) => (
                      <Link key={id} to={hrefVivienda(id)} className="mt-0.5 inline-block font-bold underline underline-offset-2">
                        Ver {vivienda(s, id)?.direccion}
                      </Link>
                    ))}
                </li>
              )
            })}
          </ul>
        )}
      </div>
      <RegistrarSheet viviendaId={viviendaId} open={open} onClose={() => setOpen(false)} />
    </section>
  )
}
