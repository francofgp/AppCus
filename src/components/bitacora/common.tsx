import { CloudUpload, CookingPot, Flame, GitBranchPlus, RefreshCcw, Settings2, UserSearch, Wrench, type LucideIcon } from 'lucide-react'
import { ESTADOS_PASO, PASOS, RESPALDOS } from '@/data/catalogo'
import type { Respaldo, Trabajo, TipoTrabajo } from '@/data/types'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/primitives'

const TIPO_ICON: Record<TipoTrabajo, LucideIcon> = {
  instalacion: Flame,
  ampliacion: GitBranchPlus,
  rehabilitacion: RefreshCcw,
  reparacion: Wrench,
  service: Settings2,
  artefacto: CookingPot,
  terceros: UserSearch,
}

export function TipoIcon({ tipo, className }: { tipo: TipoTrabajo; className?: string }) {
  const Icon = TIPO_ICON[tipo]
  return (
    <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', tipo === 'terceros' ? 'bg-warn-soft text-warn' : 'bg-gas-soft text-grafito', className)}>
      <Icon className="size-5" aria-hidden />
    </span>
  )
}

export function RespaldoBadge({ respaldo, className }: { respaldo: Respaldo; className?: string }) {
  const tone = respaldo === 'ecogas' ? 'ok' : respaldo === 'documentos' ? 'info' : 'neutral'
  return (
    <Badge tone={tone} className={className}>
      {RESPALDOS[respaldo].label}
    </Badge>
  )
}

export function PendienteBadge({ className }: { className?: string }) {
  return (
    <Badge tone="warn" className={className}>
      <CloudUpload className="size-3" aria-hidden /> Sin subir
    </Badge>
  )
}

/** Estado del trámite en una línea: "PIG aprobado · Parcial pendiente". */
export function TramiteResumen({ trabajo, className }: { trabajo: Trabajo; className?: string }) {
  if (!trabajo.tramite?.length) return null
  const actual = trabajo.tramite.find((p) => p.estado !== 'aprobado') ?? trabajo.tramite.at(-1)!
  const tone = actual.estado === 'aprobado' ? 'ok' : actual.estado === 'observado' ? 'danger' : actual.estado === 'presentado' ? 'info' : 'gas'
  return (
    <Badge tone={tone} className={className}>
      {PASOS[actual.id].corto} {ESTADOS_PASO[actual.estado].toLowerCase()}
    </Badge>
  )
}
