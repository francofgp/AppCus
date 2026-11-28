import { useState } from 'react'
import { ShieldAlert } from 'lucide-react'
import { ACCIONES_ANOMALIA, AMBIENTES, ESTADOS_ANOMALIA, GRAVEDADES, TIPOS_ANOMALIA } from '@/data/catalogo'
import type { Anomalia, Gravedad } from '@/data/types'
import { addDays, fmtFecha, today } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { avisarAnomalia, crearAnomalia, resolverAnomalia, toast } from '@/state/actions'
import { getState, useDemo } from '@/state/store'
import { anomaliaVencida, persona, vinculosActuales } from '@/state/selectors'
import { Button } from '@/components/ui/button'
import { Sheet } from '@/components/ui/overlay'
import { Badge, Chips, Field, inputClass, type BadgeTone } from '@/components/ui/primitives'
import { PendienteBadge } from './common'

const OTRA = 'Otra persona'

function estadoTone(a: Anomalia): BadgeTone {
  if (a.estado === 'resuelta') return 'ok'
  return anomaliaVencida(a) || a.gravedad === 'principal' ? 'danger' : 'warn'
}

export function AnomaliaBadges({ a }: { a: Anomalia }) {
  return (
    <>
      <Badge tone={estadoTone(a)}>{anomaliaVencida(a) ? 'Plazo vencido' : ESTADOS_ANOMALIA[a.estado]}</Badge>
      <Badge>{GRAVEDADES[a.gravedad].label}</Badge>
      {a.pendiente && <PendienteBadge />}
    </>
  )
}

/** Detalle de una anomalía: avisar al cliente y marcarla resuelta. `soloLectura` para el propietario. */
export function AnomaliaSheet({ id, onClose, soloLectura }: { id: string | null; onClose: () => void; soloLectura?: boolean }) {
  const s = useDemo((st) => st)
  const a = s.anomalias.find((x) => x.id === id)
  const [quien, setQuien] = useState<string>()
  const actuales = a ? vinculosActuales(s.vinculos, a.viviendaId) : []
  const nombres = actuales.map((l) => persona(s, l.personaId)!.nombre)
  const opciones = [...nombres, OTRA]
  // El sheet se reusa entre anomalías (y viviendas, en la PC): un nombre elegido antes solo vale si está en esta lista.
  const elegido = quien && opciones.includes(quien) ? quien : undefined
  return (
    <Sheet open={!!a} onClose={onClose} title="Anomalía">
      {a && (
        <div className="flex flex-col gap-4">
          <div className="flex gap-3">
            <span className={cn('grid size-11 shrink-0 place-items-center rounded-xl', a.estado === 'resuelta' ? 'bg-ok-soft text-ok' : 'bg-danger-soft text-danger')}>
              <ShieldAlert className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-[17px] font-extrabold">{a.tipo}</p>
              <p className="text-[13px] text-muted">
                {a.ambiente} · detectada el {fmtFecha(a.fecha)}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                <AnomaliaBadges a={a} />
              </div>
            </div>
          </div>
          <p className="text-[14.5px] leading-relaxed">{a.descripcion}</p>
          <dl className="divide-y divide-line rounded-2xl border border-line bg-surface px-3 text-[14px]">
            <div className="flex justify-between gap-3 py-2">
              <dt className="text-muted">Gravedad</dt>
              <dd className="text-right font-semibold">{GRAVEDADES[a.gravedad].texto}</dd>
            </div>
            <div className="flex justify-between gap-3 py-2">
              <dt className="text-muted">Qué se hizo</dt>
              <dd className="font-semibold">{a.accion}</dd>
            </div>
            {a.avisadoFecha && (
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-muted">Avisado a</dt>
                <dd className="font-semibold">
                  {persona(s, a.avisadoA)?.nombre ?? OTRA} · {fmtFecha(a.avisadoFecha)}
                </dd>
              </div>
            )}
            {a.plazoDias && a.estado !== 'resuelta' && (
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-muted">Plazo</dt>
                <dd className={cn('font-semibold', anomaliaVencida(a) && 'text-danger')}>
                  {a.plazoDias} días · hasta el {fmtFecha(addDays(a.avisadoFecha ?? a.fecha, a.plazoDias))}
                </dd>
              </div>
            )}
            {a.resueltaFecha && (
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-muted">Resuelta</dt>
                <dd className="font-semibold">{fmtFecha(a.resueltaFecha)}</dd>
              </div>
            )}
          </dl>
          {!soloLectura && a.estado === 'detectada' && (
            <Field label="¿A quién le avisaste?">
              <Chips label="Avisado a" options={opciones} value={elegido} onChange={setQuien} />
            </Field>
          )}
          {!soloLectura && a.estado === 'detectada' && (
            <Button
              block
              disabled={!elegido}
              onClick={() => {
                avisarAnomalia(a.id, elegido === OTRA ? undefined : actuales[nombres.indexOf(elegido!)]?.personaId)
                setQuien(undefined)
                toast('Aviso registrado con la fecha de hoy', 'ok')
              }}
            >
              Registrar el aviso
            </Button>
          )}
          {!soloLectura && a.estado === 'avisada' && (
            <Button
              variant="gas"
              block
              onClick={() => {
                resolverAnomalia(a.id)
                toast('Anomalía resuelta. Queda en la historia.', 'ok')
              }}
            >
              Marcar como resuelta
            </Button>
          )}
          <p className="text-[12px] leading-snug text-muted">Principal y secundaria, como en la NAG-226. Los plazos de regularización están en revisión: a confirmar.</p>
        </div>
      )}
    </Sheet>
  )
}

export function NuevaAnomaliaSheet({ viviendaId, trabajoId, ambiente: ambienteInicial, open, onClose }: { viviendaId: string; trabajoId?: string; ambiente?: string; open: boolean; onClose: () => void }) {
  const [tipo, setTipo] = useState<string>(TIPOS_ANOMALIA[0])
  const [gravedad, setGravedad] = useState<Gravedad>('secundaria')
  const [ambiente, setAmbiente] = useState<string>(ambienteInicial ?? 'Cocina')
  const [accion, setAccion] = useState<string>('Solo aviso')
  const [descripcion, setDescripcion] = useState('')
  const guardar = () => {
    crearAnomalia({ viviendaId, trabajoId, fecha: today(), tipo, gravedad, ambiente, descripcion: descripcion.trim() || tipo, accion, plazoDias: gravedad === 'secundaria' ? 90 : undefined })
    toast(getState().offline ? 'Anomalía guardada en el celular' : 'Anomalía registrada', 'ok')
    setDescripcion('')
    onClose()
  }
  return (
    <Sheet open={open} onClose={onClose} title="Registrar anomalía">
      <div className="flex flex-col gap-4">
        <Field label="Qué encontraste">
          <Chips label="Tipo de anomalía" options={TIPOS_ANOMALIA} value={tipo} onChange={setTipo} />
        </Field>
        <Field label="Gravedad" hint={GRAVEDADES[gravedad].texto}>
          <Chips
            label="Gravedad"
            options={Object.values(GRAVEDADES).map((g) => g.label)}
            value={GRAVEDADES[gravedad].label}
            onChange={(l) => setGravedad((Object.keys(GRAVEDADES) as Gravedad[]).find((k) => GRAVEDADES[k].label === l)!)}
          />
        </Field>
        <Field label="Ambiente">
          <Chips label="Ambiente" options={AMBIENTES} value={ambiente} onChange={setAmbiente} />
        </Field>
        <Field label="Qué hiciste">
          <Chips label="Acción" options={ACCIONES_ANOMALIA} value={accion} onChange={setAccion} />
        </Field>
        <Field label="Detalle" hint="Opcional">
          <textarea className={cn(inputClass, 'h-20 py-3')} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} placeholder="Ej: rejilla inferior tapada por un mueble" />
        </Field>
        <Button variant="gas" size="lg" block onClick={guardar}>
          Guardar anomalía
        </Button>
      </div>
    </Sheet>
  )
}

/** Lo primero que tiene que ver el próximo que entre a la casa. */
export function AnomaliasAbiertas({ viviendaId, onOpen, className }: { viviendaId: string; onOpen: (id: string) => void; className?: string }) {
  const abiertas = useDemo((s) => s.anomalias.filter((a) => a.viviendaId === viviendaId && a.estado !== 'resuelta'))
  if (!abiertas.length) return null
  return (
    <div className={cn('rounded-2xl border border-danger/30 bg-danger-soft/60 p-3', className)}>
      <p className="flex items-center gap-1.5 text-[12px] font-extrabold tracking-[0.1em] text-danger uppercase">
        <ShieldAlert className="size-4" aria-hidden /> {abiertas.length === 1 ? 'Anomalía abierta' : `${abiertas.length} anomalías abiertas`}
      </p>
      <ul className="mt-1.5 flex flex-col gap-1">
        {abiertas.map((a) => (
          <li key={a.id}>
            <button type="button" onClick={() => onOpen(a.id)} className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-1 py-1 text-left hover:bg-danger-soft">
              <span className="text-[14px] font-semibold">
                {a.tipo} <span className="font-normal text-grafito-3">· {a.ambiente}</span>
              </span>
              <Badge tone={estadoTone(a)}>{anomaliaVencida(a) ? 'Plazo vencido' : ESTADOS_ANOMALIA[a.estado]}</Badge>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
