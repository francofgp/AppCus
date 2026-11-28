import { Link } from 'react-router'
import { ChevronRight, KeyRound, LandPlot, ShieldAlert } from 'lucide-react'
import { ROLES } from '@/data/catalogo'
import type { Anomalia, EventoCatastro } from '@/data/types'
import { fmtFecha, year } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { useDemo } from '@/state/store'
import { conRol, historia, loteOriginal, persona, textoCatastro, vinculosEn, vivienda, type EventoHistoria } from '@/state/selectors'
import { quienHizo, tipoLabel } from '@/lib/textos'
import { PendienteBadge, RespaldoBadge, TipoIcon, TramiteResumen } from './common'
import { AnomaliaBadges } from './Anomalias'
import { Badge } from '@/components/ui/primitives'

function EventoVinculo({ ev }: { ev: Extract<EventoHistoria, { kind: 'vinculo' }> }) {
  const s = useDemo((st) => st)
  const l = ev.vinculo
  const nombre = persona(s, l.personaId)?.nombre ?? '—'
  const anterior = s.vinculos.find((o) => o.viviendaId === l.viviendaId && o.rol === l.rol && o.hasta === l.desde)
  const texto = !ev.inicio
    ? `${nombre} dejó de ser ${ROLES[l.rol].toLowerCase()}`
    : anterior
      ? `Cambio de ${ROLES[l.rol].toLowerCase()}: ${persona(s, anterior.personaId)?.nombre} → ${nombre}`
      : l.rol === 'inquilino'
        ? `Entró a alquilar ${nombre}`
        : l.rol === 'inmobiliaria'
          ? `La administra ${nombre}`
          : `${ROLES[l.rol]}: ${nombre}`
  return (
    <div className="flex items-center gap-3 py-2 pl-1">
      <span className="grid size-8 shrink-0 place-items-center rounded-full border border-dashed border-grafito-3/40 bg-surface text-grafito-3">
        <KeyRound className="size-4" aria-hidden />
      </span>
      <p className="flex-1 text-[13px] leading-snug text-grafito-3">
        <span className="font-semibold text-fg">{texto}</span>
        <span className="block text-muted">
          {fmtFecha(ev.fecha)}
          {l.evidencia && ` · ${l.evidencia}`}
        </span>
      </p>
    </div>
  )
}

function EventoTrabajo({ ev, href, onOpen }: { ev: Extract<EventoHistoria, { kind: 'trabajo' }>; href?: string; onOpen?: (id: string) => void }) {
  const s = useDemo((st) => st)
  const t = ev.trabajo
  const firmante = persona(s, t.firmanteId)
  const enEseMomento = vinculosEn(s.vinculos, t.viviendaId, t.fecha)
  const dueno = persona(s, conRol(enEseMomento, 'propietario')[0]?.personaId)
  const inquilino = persona(s, conRol(enEseMomento, 'inquilino')[0]?.personaId)
  const fotos = s.fotos.filter((f) => f.trabajoId === t.id).length
  const className = 'group flex w-full cursor-pointer gap-3 rounded-2xl border border-line bg-surface p-3 text-left press-card hover:border-grafito-3/40'
  const content = (
    <>
      <TipoIcon tipo={t.tipo} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[15px] leading-snug font-bold">{t.titulo}</p>
          <ChevronRight className="mt-0.5 size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden />
        </div>
        <p className="mt-0.5 text-[12.5px] text-muted">
          {tipoLabel(t)} · {fmtFecha(t.fecha)}
          {fotos > 0 && ` · ${fotos} foto${fotos > 1 ? 's' : ''}`}
        </p>
        <p className="mt-1.5 text-[12.5px] leading-snug text-grafito-3">
          <b className="font-semibold text-fg">Lo hizo:</b> {quienHizo(t)}
          {firmante && (
            <>
              {' '}
              · <b className="font-semibold text-fg">Firmó:</b> {firmante.nombre}
            </>
          )}
        </p>
        {(dueno || inquilino) && (
          <p className="mt-0.5 text-[12.5px] leading-snug text-muted">
            En ese momento: {dueno && `dueño ${dueno.nombre}`}
            {inquilino && ` · inquilino ${inquilino.nombre}`}
          </p>
        )}
        <div className="mt-2 flex flex-wrap gap-1.5">
          {t.estado === 'en_curso' && <Badge tone="dark">En curso</Badge>}
          <RespaldoBadge respaldo={t.respaldo} />
          <TramiteResumen trabajo={t} />
          {t.pendiente && <PendienteBadge />}
        </div>
      </div>
    </>
  )
  return href ? (
    <Link to={href} className={className}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={() => onOpen?.(t.id)} className={className}>
      {content}
    </button>
  )
}

function EventoAnomalia({ a, onOpen }: { a: Anomalia; onOpen?: (id: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onOpen?.(a.id)}
      className={cn('flex w-full cursor-pointer gap-3 rounded-2xl border p-3 text-left press-card', a.estado === 'resuelta' ? 'border-line bg-surface' : 'border-danger/30 bg-danger-soft/50')}
    >
      <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', a.estado === 'resuelta' ? 'bg-ok-soft text-ok' : 'bg-danger-soft text-danger')}>
        <ShieldAlert className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] leading-snug font-bold">Anomalía: {a.tipo}</span>
        <span className="mt-0.5 block text-[12.5px] text-muted">
          {a.ambiente} · {fmtFecha(a.fecha)}
        </span>
        <span className="mt-2 flex flex-wrap gap-1.5">
          <AnomaliaBadges a={a} />
        </span>
      </span>
    </button>
  )
}

function EventoCatastroRow({ e, hrefVivienda, viviendaId }: { e: EventoCatastro; hrefVivienda?: (id: string) => string; viviendaId: string }) {
  const s = useDemo((st) => st)
  const otra = [...e.origen, ...e.destino].find((id) => id !== viviendaId)
  return (
    <div className="flex items-center gap-3 py-2 pl-1">
      <span className="grid size-8 shrink-0 place-items-center rounded-full border border-dashed border-grafito-3/40 bg-surface text-grafito-3">
        <LandPlot className="size-4" aria-hidden />
      </span>
      <p className="flex-1 text-[13px] leading-snug text-grafito-3">
        <span className="font-semibold text-fg">{textoCatastro(s, e)}</span>
        <span className="block text-muted">
          {fmtFecha(e.fecha)}
          {otra && hrefVivienda && (
            <>
              {' · '}
              <Link to={hrefVivienda(otra)} className="font-semibold text-fg underline underline-offset-2">
                Ver {vivienda(s, otra)?.direccion}
              </Link>
            </>
          )}
        </span>
      </p>
    </div>
  )
}

const eventoKey = (ev: EventoHistoria) =>
  ev.kind === 'trabajo' ? ev.trabajo.id : ev.kind === 'anomalia' ? ev.anomalia.id : ev.kind === 'catastro' ? ev.evento.id : `${ev.vinculo.id}-${ev.inicio}`

/** Línea de tiempo de la vivienda: trabajos, anomalías, lotes y cambios de dueño, agrupados por año. */
export function Historia({
  viviendaId,
  hrefTrabajo,
  onOpenTrabajo,
  onOpenAnomalia,
  hrefVivienda,
  className,
}: {
  viviendaId: string
  hrefTrabajo?: (id: string) => string
  onOpenTrabajo?: (id: string) => void
  onOpenAnomalia?: (id: string) => void
  hrefVivienda?: (id: string) => string
  className?: string
}) {
  const eventos = useDemo((s) => historia(s, viviendaId))
  const original = useDemo((s) => loteOriginal(s, viviendaId))
  return (
    <div className={className}>
      <ol className="relative flex flex-col gap-2" aria-label="Historia de la vivienda">
        {eventos.map((ev, i) => {
          const y = year(ev.fecha)
          const header = i === 0 || y !== year(eventos[i - 1].fecha)
          return (
            <li key={eventoKey(ev)}>
              {header && <p className="mt-2 mb-1 px-1 font-display text-[22px] text-grafito/80 tabular first:mt-0">{y}</p>}
              {ev.kind === 'trabajo' && <EventoTrabajo ev={ev} href={hrefTrabajo?.(ev.trabajo.id)} onOpen={onOpenTrabajo} />}
              {ev.kind === 'vinculo' && <EventoVinculo ev={ev} />}
              {ev.kind === 'anomalia' && <EventoAnomalia a={ev.anomalia} onOpen={onOpenAnomalia} />}
              {ev.kind === 'catastro' && <EventoCatastroRow e={ev.evento} viviendaId={viviendaId} hrefVivienda={hrefVivienda} />}
            </li>
          )
        })}
      </ol>
      {original?.vivienda && (
        <p className="mt-4 rounded-2xl border border-dashed border-line px-3 py-3 text-[13.5px] leading-snug text-grafito-3">
          Antes de {year(original.evento.fecha)}, este terreno era parte de <b className="text-fg">{original.vivienda.direccion}</b>. Lo que se hizo ahí antes de la subdivisión también es historia de este lote.
          {hrefVivienda && (
            <Link to={hrefVivienda(original.vivienda.id)} className="mt-1 block font-bold text-fg underline underline-offset-2">
              Ver la historia del lote original
            </Link>
          )}
        </p>
      )}
    </div>
  )
}
