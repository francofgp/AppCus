import { useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router'
import { FileText, MapPinned, Plus, Share2, ShieldAlert } from 'lucide-react'
import { AnomaliaSheet, AnomaliasAbiertas, NuevaAnomaliaSheet } from '@/components/bitacora/Anomalias'
import { CatastroPanel } from '@/components/bitacora/Catastro'
import { CompartirSheet } from '@/components/bitacora/Compartir'
import { TIPOS_VIVIENDA } from '@/data/catalogo'
import { cn, mapsUrl } from '@/lib/utils'
import { useDemo } from '@/state/store'
import { direccionCompleta, fotosDeVivienda, vivienda } from '@/state/selectors'
import { Screen, ScreenHeader } from '@/components/app/layout'
import { Historia } from '@/components/bitacora/Historia'
import { Personas } from '@/components/bitacora/Personas'
import { FichaTecnica } from '@/components/bitacora/FichaTecnica'
import { FotoViewer } from '@/components/bitacora/Fotos'
import { Plano } from '@/components/ui/Plano'
import { PendienteBadge } from '@/components/bitacora/common'

const TABS = [
  { id: 'historia', label: 'Historia' },
  { id: 'personas', label: 'Personas' },
  { id: 'instalacion', label: 'Instalación' },
  { id: 'plano', label: 'Plano' },
] as const
type TabId = (typeof TABS)[number]['id']

const ARCHIVOS_PLANO = [
  { nombre: 'plano-mendoza-1450-conforme-2016.pdf', peso: '840 KB', tipo: 'PDF', vista: true },
  { nombre: 'plano-mendoza-1450-ampliacion.dwg', peso: '1,2 MB', tipo: 'DWG', vista: false },
]

export function ArchivosPlano({ className }: { className?: string }) {
  return (
    <ul className={cn('flex flex-col divide-y divide-line rounded-2xl border border-line bg-surface', className)}>
      {ARCHIVOS_PLANO.map((a) => (
        <li key={a.nombre} className="flex items-center gap-3 px-3 py-2.5">
          <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl text-[10px] font-extrabold', a.tipo === 'DWG' ? 'bg-info-soft text-info' : 'bg-danger-soft text-danger')}>{a.tipo}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13.5px] font-bold">{a.nombre}</p>
            <p className="text-[12px] text-muted">
              {a.peso} · {a.vista ? 'con vista previa' : 'se guarda el original, sin vista previa'}
            </p>
          </div>
          <FileText className="size-4 text-muted" aria-hidden />
        </li>
      ))}
    </ul>
  )
}

export function Vivienda() {
  const { id = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') as TabId) || 'historia'
  const v = useDemo((s) => vivienda(s, id))
  const fotos = useDemo((s) => fotosDeVivienda(s, id).filter((f) => f.pin))
  const [foto, setFoto] = useState<string | null>(null)
  const [anomalia, setAnomalia] = useState<string | null>(null)
  const [sheet, setSheet] = useState<'compartir' | 'anomalia' | null>(null)
  if (!v) return <Navigate to="/app/viviendas" replace />
  const tabs = TABS.filter((t) => t.id !== 'plano' || v.plano)
  const hrefVivienda = (vid: string) => `/app/vivienda/${vid}`

  return (
    <Screen>
      <ScreenHeader
        back="/app/viviendas"
        title={v.direccion}
        right={
          <button type="button" onClick={() => setSheet('compartir')} aria-label="Compartir la carpeta" className="grid size-10 cursor-pointer place-items-center rounded-full hover:bg-surface-2">
            <Share2 className="size-5" />
          </button>
        }
      />
      <div className="px-4">
        <p className="font-display text-[26px]">
          {v.direccion}
          {v.unidad && <span className="text-muted">, {v.unidad}</span>}
        </p>
        <p className="mt-1 text-[14px] text-muted">
          {TIPOS_VIVIENDA[v.tipo]} · {v.barrio}, {v.localidad} {v.pendiente && <PendienteBadge className="ml-1 align-middle" />}
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <a href={mapsUrl(direccionCompleta(v) + ', Córdoba')} target="_blank" rel="noreferrer" className="flex h-11 items-center justify-center gap-2 rounded-2xl border border-line bg-surface text-[14px] font-bold">
            <MapPinned className="size-4" aria-hidden /> Google Maps
          </a>
          <Link to={`/app/nuevo?vivienda=${v.id}`} className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-gas text-[14px] font-bold text-grafito">
            <Plus className="size-4" aria-hidden /> Nuevo trabajo
          </Link>
        </div>
        <AnomaliasAbiertas viviendaId={v.id} onOpen={setAnomalia} className="mt-3" />

        <div role="tablist" aria-label="Secciones de la vivienda" className="sticky top-[calc(var(--sat,0px)+58px)] z-10 -mx-4 mt-4 flex gap-1 overflow-x-auto bg-bg/90 px-4 py-2 backdrop-blur-xl no-scrollbar">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setParams({ tab: t.id }, { replace: true })}
              className={cn('h-9 shrink-0 cursor-pointer rounded-full px-3 text-[13px] font-bold transition-colors', tab === t.id ? 'bg-grafito text-white' : 'bg-surface-2 text-grafito-3 hover:bg-line')}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-2" role="tabpanel">
          {tab === 'historia' && (
            <>
              <button type="button" onClick={() => setSheet('anomalia')} className="mb-2 flex cursor-pointer items-center gap-1.5 px-1 text-[13px] font-bold text-danger underline-offset-2 hover:underline">
                <ShieldAlert className="size-4" aria-hidden /> Registrar una anomalía
              </button>
              <Historia viviendaId={v.id} hrefTrabajo={(tid) => `/app/trabajo/${tid}`} onOpenAnomalia={setAnomalia} hrefVivienda={hrefVivienda} />
            </>
          )}
          {tab === 'personas' && <Personas viviendaId={v.id} />}
          {tab === 'instalacion' && (
            <div className="flex flex-col gap-5">
              <FichaTecnica viviendaId={v.id} />
              <CatastroPanel viviendaId={v.id} hrefVivienda={hrefVivienda} />
            </div>
          )}
          {tab === 'plano' && v.plano && (
            <div className="flex flex-col gap-3">
              <Plano pins={fotos.map((f, i) => ({ id: f.id, x: f.pin!.x, y: f.pin!.y, label: String(i + 1), tone: f.etapa }))} onPin={setFoto} />
              <p className="px-1 text-[12.5px] text-muted">Cada punto es una foto. Tocalo para verla. En la PC se ve más grande.</p>
              <ArchivosPlano />
            </div>
          )}
        </div>
      </div>
      <FotoViewer fotoId={foto} onClose={() => setFoto(null)} />
      <AnomaliaSheet id={anomalia} onClose={() => setAnomalia(null)} />
      <NuevaAnomaliaSheet viviendaId={v.id} open={sheet === 'anomalia'} onClose={() => setSheet(null)} />
      <CompartirSheet viviendaId={v.id} open={sheet === 'compartir'} onClose={() => setSheet(null)} />
    </Screen>
  )
}
