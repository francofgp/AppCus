import { useState } from 'react'
import { CloudUpload, Eye, MapPin, Trash2 } from 'lucide-react'
import { ETAPAS, ubicacionFoto } from '@/data/catalogo'
import type { Etapa, Foto } from '@/data/types'
import { fmtFecha } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { estadoFoto } from '@/lib/textos'
import { borrarFoto, toggleFotoPublica } from '@/state/actions'
import { useDemo } from '@/state/store'
import { FotoArte } from '@/components/ui/FotoArte'
import { Sheet } from '@/components/ui/overlay'
import { Badge, Switch } from '@/components/ui/primitives'

const ETAPA_TONE: Record<Etapa, 'neutral' | 'gas' | 'ok'> = { antes: 'neutral', durante: 'gas', despues: 'ok' }

export function EtapaBadge({ etapa, className }: { etapa: Etapa; className?: string }) {
  return (
    <Badge tone={ETAPA_TONE[etapa]} className={className}>
      {ETAPAS[etapa]}
    </Badge>
  )
}

/** `publico`: lo ve un cliente en el perfil, sin la nota ni los controles. */
export function FotoViewer({ fotoId, onClose, publico, soloLectura }: { fotoId: string | null; onClose: () => void; publico?: boolean; soloLectura?: boolean }) {
  const foto = useDemo((s) => s.fotos.find((f) => f.id === fotoId))
  const syncing = useDemo((s) => s.syncing)
  const [last, setLast] = useState<Foto | undefined>(foto)
  if (foto && foto !== last) setLast(foto)
  const f = foto ?? last
  return (
    <Sheet open={!!foto} onClose={onClose} title={f ? `Foto · ${f.ambiente}` : 'Foto'}>
      {f && (
        <div className="flex flex-col gap-4">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface-2">
            <FotoArte foto={f} etiqueta={!f.src} />
            <EtapaBadge etapa={f.etapa} className="absolute top-2 left-2" />
            {f.tramo && <Badge tone="dark" className="absolute top-2 right-2">Tramo {f.tramo}</Badge>}
          </div>
          <div>
            <p className="flex items-start gap-1.5 text-[15px] leading-snug font-semibold">
              <MapPin className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden /> {publico ? ubicacionFoto({ ...f, nota: undefined }) : ubicacionFoto(f)}
            </p>
            <p className="mt-1 pl-5.5 text-[13px] text-muted">
              {fmtFecha(f.fecha)}
              {!publico && ` · ${f.hora} h`}
              {' · '}
              {estadoFoto(f, syncing)}
            </p>
          </div>
          {!publico && !soloLectura && (
          <label className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-3">
            <span className="flex items-center gap-2.5">
              <Eye className="size-5 text-muted" aria-hidden />
              <span>
                <span className="block text-[14px] font-bold">Mostrar en mi perfil</span>
                <span className="block text-[12.5px] text-muted">Sin dirección ni nombres: solo el barrio.</span>
              </span>
            </span>
            <Switch checked={f.publica} onChange={() => toggleFotoPublica(f.id)} label="Mostrar en mi perfil" />
          </label>
          )}
          {f.src && !publico && !soloLectura && (
            <button
              type="button"
              onClick={() => {
                borrarFoto(f.id)
                onClose()
              }}
              className="flex cursor-pointer items-center justify-center gap-1.5 text-[13px] font-semibold text-danger"
            >
              <Trash2 className="size-4" aria-hidden /> Borrar foto
            </button>
          )}
        </div>
      )}
    </Sheet>
  )
}

export function FotoThumb({ foto, onClick, className }: { foto: Foto; onClick: () => void; className?: string }) {
  const syncing = useDemo((s) => s.syncing)
  return (
    <button type="button" onClick={onClick} className={cn('group relative aspect-[4/3] cursor-pointer overflow-hidden rounded-xl bg-surface-2 press-card', className)}>
      <FotoArte foto={foto} decorativa />
      {foto.tramo && (
        <span className="absolute top-1 right-1 rounded-md bg-grafito/80 px-1 text-[10px] font-extrabold text-white">
          <span className="sr-only">Tramo </span>
          {foto.tramo}
        </span>
      )}
      {foto.pendiente && (
        <span className={cn('absolute bottom-1 left-1 grid size-5 place-items-center rounded-full text-white', syncing ? 'bg-info' : 'bg-warn')} title={estadoFoto(foto, syncing)}>
          <CloudUpload className={cn('size-3', syncing && 'animate-blink')} aria-hidden />
          <span className="sr-only">, {estadoFoto(foto, syncing)}, </span>
        </span>
      )}
      <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-grafito/70 to-transparent px-1.5 pt-4 pb-1 text-left text-[10.5px] font-semibold text-white">{foto.ambiente}</span>
      <span className="sr-only">: ver foto ({ubicacionFoto({ ...foto, ambiente: '' }).replace(/^ · /, '')})</span>
    </button>
  )
}

/** Fotos de un trabajo, agrupadas por etapa. */
export function FotoGrid({ trabajoId, cols = 3, soloLectura }: { trabajoId: string; cols?: 3 | 4; soloLectura?: boolean }) {
  const fotos = useDemo((s) => s.fotos.filter((f) => f.trabajoId === trabajoId))
  const [open, setOpen] = useState<string | null>(null)
  if (!fotos.length) return <p className="rounded-2xl border border-dashed border-line px-3 py-4 text-[14px] text-muted">Todavía no hay fotos.</p>
  return (
    <div className="flex flex-col gap-3">
      {(Object.keys(ETAPAS) as Etapa[]).map((etapa) => {
        const list = fotos.filter((f) => f.etapa === etapa)
        if (!list.length) return null
        return (
          <div key={etapa}>
            <p className="mb-1.5 flex items-center gap-2 px-1 text-[12px] font-bold text-muted">
              <EtapaBadge etapa={etapa} /> {list.length} foto{list.length > 1 && 's'}
            </p>
            <div className={cn('grid gap-1.5', cols === 4 ? 'grid-cols-4' : 'grid-cols-3')}>
              {list.map((f) => (
                <FotoThumb key={f.id} foto={f} onClick={() => setOpen(f.id)} />
              ))}
            </div>
          </div>
        )
      })}
      <FotoViewer fotoId={open} onClose={() => setOpen(null)} soloLectura={soloLectura} />
    </div>
  )
}
