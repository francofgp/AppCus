import { useState } from 'react'
import { FileCheck2, Phone, UserPlus } from 'lucide-react'
import { ROLES, TIPOS_TRABAJO } from '@/data/catalogo'
import type { Rol } from '@/data/types'
import { fmtFecha, fmtMes, parseISO, today, year } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { cambiarVinculo, toast } from '@/state/actions'
import { useDemo } from '@/state/store'
import { conRol, legajo, persona, vinculosActuales, vinculosDe } from '@/state/selectors'
import { Button } from '@/components/ui/button'
import { Avatar, Card, Chips, Field, SectionTitle, inputClass } from '@/components/ui/primitives'
import { Sheet } from '@/components/ui/overlay'

const ORDEN: Rol[] = ['propietario', 'inmobiliaria', 'inquilino']

/** "¿A quién llamo?": quién está hoy y quién firmó la instalación aprobada (que no cambia aunque se venda). */
export function AQuienLlamo({ viviendaId, className }: { viviendaId: string; className?: string }) {
  const s = useDemo((st) => st)
  const hoy = vinculosActuales(s.vinculos, viviendaId).sort((a, b) => ORDEN.indexOf(a.rol) - ORDEN.indexOf(b.rol))
  const { aprobados, enTramite } = legajo(s, viviendaId)
  const duenoHoy = conRol(hoy, 'propietario')[0]?.personaId
  return (
    <Card className={cn('overflow-hidden', className)}>
      <div className="p-4">
        <p className="text-[12px] font-extrabold tracking-[0.12em] text-muted uppercase">Hoy</p>
        <ul className="mt-2 flex flex-col gap-2.5">
          {hoy.map((l) => {
            const p = persona(s, l.personaId)!
            return (
              <li key={l.id} className="flex items-center gap-3">
                <Avatar name={p.nombre} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-bold">{p.nombre}</p>
                  <p className="text-[12.5px] text-muted">
                    {ROLES[l.rol]} desde {fmtMes(l.desde)}
                  </p>
                </div>
                {p.telefono && (
                  <a href={`tel:${p.telefono.replace(/\D/g, '')}`} aria-label={`Llamar a ${p.nombre}`} className="grid size-10 place-items-center rounded-full bg-surface-2 text-grafito hover:bg-gas-soft">
                    <Phone className="size-4" />
                  </a>
                )}
              </li>
            )
          })}
          {hoy.length === 0 && <li className="text-[14px] text-muted">Sin datos de quién vive o es dueño hoy.</li>}
        </ul>
      </div>
      {(aprobados.length > 0 || enTramite) && (
        <div className="border-t border-line bg-gas-soft/60 p-4">
          <p className="flex items-center gap-1.5 text-[12px] font-extrabold tracking-[0.12em] text-[#7a5a00] uppercase">
            <FileCheck2 className="size-4" aria-hidden /> En el legajo de Ecogas
          </p>
          <ul className="mt-2 flex flex-col gap-2">
            {aprobados.map((a) => (
              <li key={a.trabajo.id} className="text-[14px] leading-snug">
                <b>{a.paso.numero}</b> · {TIPOS_TRABAJO[a.trabajo.tipo].corto.toLowerCase()} · {fmtMes(a.paso.fecha ?? a.trabajo.fecha)}
                <span className="block text-[13px] text-grafito-3">
                  Firmó <b className="text-fg">{a.firmante?.nombre}</b>
                  {a.duenoEntonces && (
                    <>
                      {' '}
                      para <b className="text-fg">{a.duenoEntonces.nombre}</b>, el dueño de entonces
                    </>
                  )}
                </span>
              </li>
            ))}
            {enTramite && (
              <li className="text-[13px] leading-snug text-grafito-3">
                <b className="text-fg">En trámite:</b> {enTramite.paso?.numero ?? enTramite.trabajo.titulo}, con la firma de {enTramite.firmante?.nombre}
              </li>
            )}
          </ul>
          {aprobados.length > 0 && (
            <p className="mt-2.5 text-[12.5px] leading-snug text-grafito-3">
              {aprobados.some((a) => a.duenoEntonces && a.duenoEntonces.id !== duenoHoy) ? 'La casa cambió de dueño, pero el legajo sigue con esos nombres.' : 'Si la casa se vende, el legajo sigue con esos nombres.'} Ante un problema con esa instalación, Ecogas busca por ahí; el mantenimiento le toca al usuario de hoy.
            </p>
          )}
        </div>
      )}
    </Card>
  )
}

/** Franjas por rol a lo largo de los años: quién fue dueño, inquilino o inmobiliaria en cada período. */
function Franjas({ viviendaId }: { viviendaId: string }) {
  const s = useDemo((st) => st)
  const todos = vinculosDe(s.vinculos, viviendaId)
  if (!todos.length) return null
  const ini = Math.min(...todos.map((l) => parseISO(l.desde).getTime()))
  const fin = parseISO(today()).getTime()
  const pct = (d: string | null) => ((parseISO(d ?? today()).getTime() - ini) / (fin - ini)) * 100
  const roles = ORDEN.filter((r) => conRol(todos, r).length)
  const y0 = year(todos.reduce((m, l) => (l.desde < m ? l.desde : m), '9999'))
  const y1 = year(today())
  return (
    <div className="rounded-2xl border border-line bg-surface p-3">
      {roles.map((r) => (
        <div key={r} className="mb-2.5 last:mb-0">
          <p className="mb-1 text-[11px] font-bold tracking-wide text-muted uppercase">{ROLES[r]}</p>
          <div className="relative h-7 rounded-lg bg-surface-2">
            {conRol(todos, r).map((l) => (
              <div
                key={l.id}
                title={`${persona(s, l.personaId)?.nombre}: ${fmtFecha(l.desde)} – ${l.hasta ? fmtFecha(l.hasta) : 'hoy'}`}
                style={{ left: `${pct(l.desde)}%`, width: `${Math.max(pct(l.hasta) - pct(l.desde), 1.5)}%` }}
                className={cn(
                  'absolute inset-y-0 flex items-center overflow-hidden rounded-lg border-2 border-surface px-2 text-[11px] font-bold whitespace-nowrap',
                  l.hasta ? 'bg-grafito-3/80 text-white' : 'bg-gas text-grafito',
                )}
              >
                <span className="truncate">{persona(s, l.personaId)?.nombre}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
      <div className="mt-1 flex justify-between text-[11px] font-semibold text-muted tabular">
        <span>{y0}</span>
        <span>hoy</span>
      </div>
      <span className="sr-only">
        De {y0} a {y1}
      </span>
    </div>
  )
}

const EVIDENCIAS = ['Escritura', 'Boleto', 'Contrato de locación', 'Contrato de administración', 'Lo dijo el cliente'] as const

function CambioSheet({ viviendaId, open, onClose }: { viviendaId: string; open: boolean; onClose: () => void }) {
  const [rol, setRol] = useState<string>('Propietario')
  const [nombre, setNombre] = useState('')
  const [desde, setDesde] = useState(today())
  const [evidencia, setEvidencia] = useState<(typeof EVIDENCIAS)[number]>()
  const rolId = (Object.keys(ROLES) as Rol[]).find((r) => ROLES[r] === rol)!
  // El cambio no puede ser anterior al vínculo vigente de ese rol (quedaría con "hasta" antes de "desde").
  const vigente = useDemo((s) => s.vinculos.find((l) => l.viviendaId === viviendaId && l.rol === rolId && l.hasta === null))
  const minimo = vigente?.desde
  const fechaInvalida = !!minimo && desde < minimo
  const guardar = () => {
    cambiarVinculo(viviendaId, rolId, nombre.trim(), desde, evidencia)
    toast('Cambio registrado. El anterior queda en la historia.', 'ok')
    setNombre('')
    onClose()
  }
  return (
    <Sheet open={open} onClose={onClose} title="Registrar un cambio">
      <p className="-mt-2 mb-4 text-[14px] text-muted">Se vendió, entró un inquilino nuevo o cambió la inmobiliaria. El anterior no se borra: queda cerrado con la fecha.</p>
      <div className="flex flex-col gap-4">
        <Field label="¿Qué cambió?">
          <Chips label="Rol" options={Object.values(ROLES)} value={rol} onChange={setRol} />
        </Field>
        <Field label={`Nuevo ${rol.toLowerCase()}`}>
          <input className={inputClass} value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre y apellido" />
        </Field>
        <Field label="Desde" hint={fechaInvalida ? `Tiene que ser desde el ${fmtFecha(minimo!)}: ahí empezó el ${rol.toLowerCase()} actual.` : undefined}>
          <input type="date" className={inputClass} value={desde} min={minimo} max={today()} onChange={(e) => setDesde(e.target.value)} aria-invalid={fechaInvalida} />
        </Field>
        <Field label="¿Cómo lo sabés?" hint="Opcional">
          <Chips label="Respaldo" options={EVIDENCIAS} value={evidencia} onChange={setEvidencia} />
        </Field>
        <Button block variant="primary" disabled={!nombre.trim() || fechaInvalida} onClick={guardar}>
          Guardar cambio
        </Button>
      </div>
    </Sheet>
  )
}

export function Personas({ viviendaId }: { viviendaId: string }) {
  const s = useDemo((st) => st)
  const [open, setOpen] = useState(false)
  const todos = vinculosDe(s.vinculos, viviendaId)
  return (
    <div className="flex flex-col gap-5">
      <AQuienLlamo viviendaId={viviendaId} />
      <section>
        <SectionTitle
          action={
            <button type="button" onClick={() => setOpen(true)} className="flex cursor-pointer items-center gap-1 text-[13px] font-bold text-grafito underline-offset-2 hover:underline">
              <UserPlus className="size-4" aria-hidden /> Registrar cambio
            </button>
          }
        >
          Quién fue quién
        </SectionTitle>
        <Franjas viviendaId={viviendaId} />
        <ul className="mt-3 flex flex-col divide-y divide-line rounded-2xl border border-line bg-surface">
          {todos.map((l) => {
            const p = persona(s, l.personaId)!
            return (
              <li key={l.id} className={cn('flex items-center gap-3 px-3 py-2.5', l.hasta && 'opacity-75')}>
                <Avatar name={p.nombre} className="size-9 text-[12px]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-bold">{p.nombre}</p>
                  <p className="text-[12.5px] text-muted">
                    {ROLES[l.rol]} · {fmtMes(l.desde)} – {l.hasta ? fmtMes(l.hasta) : 'hoy'}
                    {l.evidencia && ` · ${l.evidencia}`}
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      </section>
      <CambioSheet viviendaId={viviendaId} open={open} onClose={() => setOpen(false)} />
    </div>
  )
}
