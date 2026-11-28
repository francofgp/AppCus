import { useState } from 'react'
import { Copy, Send } from 'lucide-react'
import type { Acceso } from '@/data/types'
import { fmtFecha } from '@/lib/dates'
import { invitar, pedirTraspaso, toast } from '@/state/actions'
import { useDemo } from '@/state/store'
import { Button } from '@/components/ui/button'
import { Sheet } from '@/components/ui/overlay'
import { Avatar, Badge, Chips, DemoTag, Field, inputClass } from '@/components/ui/primitives'

const ROL_ACCESO: Record<Acceso['rol'], string> = { propietario: 'Propietario', inmobiliaria: 'Inmobiliaria', gasista: 'Gasista' }
const TIPO_ACCESO: Record<Acceso['tipo'], string> = { invitacion: 'Invitado por vos', pedido: 'Pidió acceso', traspaso: 'Le pasás la carpeta' }

export function EstadoAcceso({ a }: { a: Acceso }) {
  return a.estado === 'aprobado' ? <Badge tone="ok">Con acceso</Badge> : a.estado === 'rechazado' ? <Badge tone="danger">Rechazado</Badge> : <Badge tone="warn">Espera al dueño</Badge>
}

/** Adelanto: invitar al dueño o la inmobiliaria, pasar la carpeta a otro gasista y ver quién pidió acceso. */
export function CompartirSheet({ viviendaId, open, onClose }: { viviendaId: string; open: boolean; onClose: () => void }) {
  const accesos = useDemo((s) => s.accesos.filter((a) => a.viviendaId === viviendaId))
  const [rol, setRol] = useState<string>('Propietario')
  const [nombre, setNombre] = useState('')
  const [gasista, setGasista] = useState('')
  const link = `${window.location.origin}/propietario`
  return (
    <Sheet open={open} onClose={onClose} title="Compartir la carpeta">
      <div className="flex flex-col gap-5">
        <section>
          <p className="text-[15px] font-bold">Invitar al dueño o la inmobiliaria</p>
          <p className="mt-0.5 text-[13px] text-muted">Ven los trabajos, las fotos y los papeles. No pueden subir ni cambiar nada.</p>
          <div className="mt-3 flex flex-col gap-3">
            <Chips label="Rol" options={['Propietario', 'Inmobiliaria']} value={rol} onChange={setRol} />
            <input className={inputClass} value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre" aria-label="Nombre de la persona invitada" />
            <Button
              block
              disabled={!nombre.trim()}
              onClick={() => {
                invitar(viviendaId, nombre.trim(), rol === 'Propietario' ? 'propietario' : 'inmobiliaria')
                void navigator.clipboard?.writeText(link)
                toast('Invitación lista: el link quedó copiado', 'ok')
                setNombre('')
              }}
            >
              <Send className="size-4" aria-hidden /> Invitar y copiar el link
            </Button>
            <p className="flex items-center gap-1.5 text-[12px] text-muted">
              <Copy className="size-3.5" aria-hidden /> Link de ejemplo: {link.replace(/^https?:\/\//, '')} <DemoTag>DEMO</DemoTag>
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-dashed border-line p-3">
          <p className="flex items-center gap-2 text-[15px] font-bold">
            Pasar la carpeta a otro gasista <Badge tone="gas">Idea a futuro</Badge>
          </p>
          <p className="mt-0.5 text-[13px] text-muted">Si otro gasista se hace cargo de la casa, le pasás la historia. Lo tiene que aprobar el dueño.</p>
          <Field label="Gasista">
            <input className={`${inputClass} mt-2`} value={gasista} onChange={(e) => setGasista(e.target.value)} placeholder="Nombre o matrícula" />
          </Field>
          <Button
            variant="outline"
            block
            className="mt-3"
            disabled={!gasista.trim()}
            onClick={() => {
              pedirTraspaso(viviendaId, gasista.trim())
              toast('Pedido enviado al dueño', 'ok')
              setGasista('')
            }}
          >
            Pedir aprobación al dueño
          </Button>
        </section>

        <section>
          <p className="mb-2 text-[15px] font-bold">Quién tiene acceso</p>
          {accesos.length ? (
            <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-surface">
              {accesos.map((a) => (
                <li key={a.id} className="flex items-center gap-3 px-3 py-2.5">
                  <Avatar name={a.nombre} className="size-9 text-[12px]" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-bold">{a.nombre}</p>
                    <p className="text-[12px] text-muted">
                      {ROL_ACCESO[a.rol]} · {TIPO_ACCESO[a.tipo]} · {fmtFecha(a.fecha)}
                    </p>
                  </div>
                  <EstadoAcceso a={a} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[14px] text-muted">Solo vos.</p>
          )}
        </section>
      </div>
    </Sheet>
  )
}
