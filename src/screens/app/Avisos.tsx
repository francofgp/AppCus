import { Link } from 'react-router'
import { Bell, CheckCircle2, ChevronRight, MessageSquare } from 'lucide-react'
import { fmtRelativa } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { confirmarSolicitud, toast } from '@/state/actions'
import { useDemo } from '@/state/store'
import { avisos, persona, vivienda } from '@/state/selectors'
import { Screen, ScreenHeader } from '@/components/app/layout'
import { Button } from '@/components/ui/button'
import { SectionTitle } from '@/components/ui/primitives'

const TONE = { danger: 'bg-danger-soft text-danger', warn: 'bg-warn-soft text-warn', info: 'bg-info-soft text-info', gas: 'bg-gas-soft text-grafito' }

/** Avisos dentro de la app, sin notificaciones al celular. */
export function Avisos() {
  const s = useDemo((st) => st)
  const lista = avisos(s).filter((a) => !a.id.startsWith('so-'))
  const solicitudes = s.solicitudes.filter((x) => x.estado === 'pendiente')
  return (
    <Screen>
      <ScreenHeader back title="Avisos" />
      <div className="flex flex-col gap-5 px-4">
        {solicitudes.length > 0 && (
          <section>
            <SectionTitle>Te avisaron desde su página</SectionTitle>
            <ul className="flex flex-col gap-2">
              {solicitudes.map((so) => (
                <li key={so.id} className="rounded-2xl border border-line bg-surface p-3">
                  <p className="flex items-center gap-2 text-[14px] font-bold">
                    <MessageSquare className="size-4 text-info" aria-hidden /> {persona(s, so.deId)?.nombre}
                    <span className="font-normal text-muted">· {fmtRelativa(so.fecha)}</span>
                  </p>
                  <p className="mt-1 text-[14px]">{so.texto}</p>
                  <p className="mt-0.5 text-[12.5px] text-muted">{vivienda(s, so.viviendaId)?.direccion}</p>
                  <Button
                    size="sm"
                    className="mt-2.5"
                    onClick={() => {
                      confirmarSolicitud(so.id)
                      toast(so.tipo === 'venta' || so.tipo === 'inquilino' ? 'Cambio registrado en la vivienda' : 'Listo, anotado', 'ok')
                    }}
                  >
                    <CheckCircle2 className="size-4" aria-hidden /> {so.tipo === 'venta' || so.tipo === 'inquilino' ? 'Confirmar el cambio' : 'Visto'}
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section>
          <SectionTitle>Para revisar</SectionTitle>
          {lista.length ? (
            <ul className="flex flex-col gap-2">
              {lista.map((a) => (
                <li key={a.id}>
                  <Link to={a.to} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 press-card">
                    <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', TONE[a.tone])}>
                      <Bell className="size-5" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-bold">{a.titulo}</span>
                      <span className="block text-[12.5px] leading-snug text-muted">{a.texto}</span>
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-2xl border border-dashed border-line px-3 py-4 text-[14px] text-muted">Todo al día.</p>
          )}
        </section>
      </div>
    </Screen>
  )
}
