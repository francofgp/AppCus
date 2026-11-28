import { Check, Circle, CircleAlert, Clock } from 'lucide-react'
import { ESTADOS_PASO, PASOS } from '@/data/catalogo'
import type { PasoId, Trabajo } from '@/data/types'
import { fmtFecha } from '@/lib/dates'
import { cn } from '@/lib/utils'

/** Los pasos del trámite en Ecogas: PIG → parcial por fotos → final con número de CTT. */
export function TramitePasos({ trabajo, onPaso, className }: { trabajo: Trabajo; onPaso?: (p: PasoId) => void; className?: string }) {
  const pasos = trabajo.tramite ?? []
  const siguiente = pasos.find((p) => p.estado !== 'aprobado')?.id
  return (
    <ol className={cn('flex flex-col', className)}>
      {pasos.map((p, i) => {
        const info = PASOS[p.id]
        const Icon = p.estado === 'aprobado' ? Check : p.estado === 'observado' ? CircleAlert : p.estado === 'presentado' ? Clock : Circle
        const accionable = onPaso && trabajo.estado === 'en_curso' && p.id === siguiente
        return (
          <li key={p.id} className="relative flex gap-3 pb-4 last:pb-0">
            {i < pasos.length - 1 && <span className={cn('absolute top-9 bottom-0 left-[17px] w-0.5', p.estado === 'aprobado' ? 'bg-ok' : 'bg-line')} aria-hidden />}
            <span
              className={cn(
                'relative grid size-9 shrink-0 place-items-center rounded-full border-2',
                p.estado === 'aprobado' ? 'border-ok bg-ok text-white' : p.estado === 'observado' ? 'border-danger bg-danger-soft text-danger' : p.estado === 'presentado' ? 'border-info bg-info-soft text-info' : accionable ? 'border-grafito bg-gas text-grafito' : 'border-line bg-surface text-muted',
              )}
            >
              <Icon className="size-4" aria-hidden />
            </span>
            <div className="min-w-0 flex-1 pt-1">
              <p className="text-[14.5px] font-bold">
                {info.label} <span className="font-semibold text-muted">· {ESTADOS_PASO[p.estado]}</span>
              </p>
              <p className="text-[12.5px] text-muted">
                {p.numero && <b className="text-fg">{p.numero} · </b>}
                {p.fecha ? fmtFecha(p.fecha) : info.formulario}
              </p>
              {accionable && (
                <button type="button" onClick={() => onPaso(p.id)} className="mt-2 h-9 cursor-pointer rounded-xl bg-grafito px-3 text-[13px] font-bold text-white">
                  Actualizar este paso
                </button>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
