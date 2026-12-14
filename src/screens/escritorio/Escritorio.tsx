import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { FolderOpen, Map as MapIcon, MapPinned, Printer, Search, Users } from 'lucide-react'
import { YO } from '@/data/seed'
import { matriculaTexto } from '@/lib/textos'
import { MapaDiferido as Mapa } from '@/components/bitacora/MapaDiferido'
import { CatastroPanel } from '@/components/bitacora/Catastro'
import { AnomaliaSheet, AnomaliasAbiertas } from '@/components/bitacora/Anomalias'
import { TIPOS_VIVIENDA } from '@/data/catalogo'
import { fmtFecha } from '@/lib/dates'
import { cn, mapsUrl } from '@/lib/utils'
import { useDemo } from '@/state/store'
import { buscarViviendas, conRol, direccionCompleta, fotosDeVivienda, persona, trabajosDe, vinculosActuales, vivienda } from '@/state/selectors'
import { AQuienLlamo, Personas } from '@/components/bitacora/Personas'
import { Historia } from '@/components/bitacora/Historia'
import { FichaTecnica } from '@/components/bitacora/FichaTecnica'
import { FotoGrid, FotoViewer } from '@/components/bitacora/Fotos'
import { PendienteBadge, RespaldoBadge, TipoIcon, TramiteResumen } from '@/components/bitacora/common'
import { quienHizo, tipoLabel, TIPO_VIVIENDA_ICON } from '@/lib/textos'
import { TramitePasos } from '@/components/bitacora/Tramite'
import { Plano } from '@/components/ui/Plano'
import { Drawer } from '@/components/ui/overlay'
import { Avatar, Card, SectionTitle, Wordmark } from '@/components/ui/primitives'
import { ArchivosPlano } from '@/screens/app/Vivienda'
import { Carpeta } from './Carpeta'

function TrabajoDrawer({ id, onClose, onCarpeta }: { id: string | null; onClose: () => void; onCarpeta: (id: string) => void }) {
  const s = useDemo((st) => st)
  const t = s.trabajos.find((x) => x.id === id)
  const firmante = persona(s, t?.firmanteId)
  return (
    <Drawer open={!!t} onClose={onClose} title={t ? tipoLabel(t) : 'Trabajo'} className="max-w-xl">
      {t && (
        <div className="flex flex-col gap-5">
          <div className="flex items-start gap-3">
            <TipoIcon tipo={t.tipo} className="size-12" />
            <div>
              <h3 className="text-[19px] leading-snug font-extrabold">{t.titulo}</h3>
              <p className="text-[13.5px] text-muted">
                {fmtFecha(t.fecha)} · Lo hizo {quienHizo(t)}
                {firmante && ` · Firmó ${firmante.nombre}`}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <RespaldoBadge respaldo={t.respaldo} />
                <TramiteResumen trabajo={t} />
                {t.pendiente && <PendienteBadge />}
              </div>
            </div>
          </div>
          <p className="text-[14.5px] leading-relaxed text-grafito-3">{t.descripcion}</p>
          {t.tramite && (
            <div>
              <SectionTitle>Trámite en Ecogas</SectionTitle>
              <TramitePasos trabajo={t} />
              {t.estado === 'en_curso' && (
                <button type="button" onClick={() => onCarpeta(t.id)} className="mt-3 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gas text-[14px] font-bold text-grafito">
                  <FolderOpen className="size-4" aria-hidden /> Abrir la carpeta para Ecogas
                </button>
              )}
            </div>
          )}
          <div>
            <SectionTitle>Fotos</SectionTitle>
            <FotoGrid trabajoId={t.id} cols={4} />
          </div>
          {t.materiales.length > 0 && (
            <div>
              <SectionTitle>Materiales</SectionTitle>
              <ul className="divide-y divide-line rounded-2xl border border-line">
                {t.materiales.map((m, i) => (
                  <li key={`${m.desc}-${i}`} className="flex justify-between px-3 py-2 text-[14px]">
                    <span>{m.desc}</span>
                    <b className="tabular">
                      {m.cant} {m.unidad}
                    </b>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </Drawer>
  )
}

export function Escritorio() {
  const [params, setParams] = useSearchParams()
  const s = useDemo((st) => st)
  const [q, setQ] = useState('')
  const [trabajo, setTrabajo] = useState<string | null>(null)
  const [personas, setPersonas] = useState(false)
  const [foto, setFoto] = useState<string | null>(null)
  const [anomalia, setAnomalia] = useState<string | null>(null)
  const v = vivienda(s, params.get('v') ?? '') ?? s.viviendas[0]
  const carpeta = s.trabajos.find((t) => t.id === params.get('carpeta') && t.viviendaId === v.id)
  const mapa = params.get('vista') === 'mapa'
  const yo = persona(s, YO)!
  const list = buscarViviendas(s, q)
  const fotos = fotosDeVivienda(s, v.id).filter((f) => f.pin)
  const select = (id: string) => setParams({ v: id })
  const hrefVivienda = (id: string) => `/escritorio?v=${id}`

  return (
    <div className="flex h-full bg-bg">
      <aside className="no-print hidden w-80 shrink-0 flex-col border-r border-line bg-surface lg:flex">
        <div className="border-b border-line p-4">
          <Wordmark compact />
          <label className="mt-4 flex h-10 items-center gap-2 rounded-xl border border-line bg-bg px-3 focus-within:border-grafito">
            <Search className="size-4 text-muted" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} className="h-full flex-1 bg-transparent text-[14px] outline-none" placeholder="Dirección o persona" aria-label="Buscar vivienda" />
          </label>
          <button
            type="button"
            onClick={() => setParams(mapa ? { v: v.id } : { v: v.id, vista: 'mapa' })}
            aria-pressed={mapa}
            className={cn('mt-2 flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-[13.5px] font-bold transition-colors', mapa ? 'bg-grafito text-white' : 'border border-line bg-surface hover:bg-surface-2')}
          >
            <MapIcon className="size-4" aria-hidden /> Mapa de trabajos
          </button>
        </div>
        <nav aria-label="Viviendas" className="flex-1 overflow-y-auto p-2">
          {list.map((x) => {
            const Icon = TIPO_VIVIENDA_ICON[x.tipo]
            const trabajos = trabajosDe(s, x.id)
            const dueno = persona(s, conRol(vinculosActuales(s.vinculos, x.id), 'propietario')[0]?.personaId)
            return (
              <button
                key={x.id}
                type="button"
                onClick={() => select(x.id)}
                aria-current={x.id === v.id ? 'page' : undefined}
                className={cn('flex w-full cursor-pointer items-center gap-3 rounded-xl p-2.5 text-left transition-colors', x.id === v.id ? 'bg-gas-soft' : 'hover:bg-surface-2')}
              >
                <span className={cn('grid size-9 shrink-0 place-items-center rounded-lg', x.id === v.id ? 'bg-gas text-grafito' : 'bg-surface-2 text-grafito-3')}>
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-bold">
                    {x.direccion}
                    {x.unidad && `, ${x.unidad}`}
                  </span>
                  <span className="block truncate text-[12px] text-muted">
                    {dueno?.nombre ?? x.barrio} · {trabajos.length} trabajos
                  </span>
                </span>
                {trabajos.some((t) => t.estado === 'en_curso') && <span className="size-2 rounded-full bg-gas-deep" title="Trabajo en curso" />}
              </button>
            )
          })}
        </nav>
        <div className="flex items-center gap-3 border-t border-line p-4">
          <Avatar name={yo.nombre} tone="dark" className="size-9" />
          <div className="text-[13px]">
            <p className="font-bold">{yo.nombre}</p>
            <p className="text-muted">{yo.matricula ? matriculaTexto(yo) : 'Gasista · matrícula en trámite'}</p>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-[1280px] p-4 sm:p-6">
          <div className="mb-4 flex items-end gap-2 lg:hidden">
            <label className="min-w-0 flex-1">
              <span className="mb-1 block text-[12px] font-bold text-muted">Vivienda</span>
              <select value={v.id} onChange={(e) => select(e.target.value)} className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-[15px]">
                {s.viviendas.map((x) => (
                  <option key={x.id} value={x.id}>
                    {direccionCompleta(x)}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={() => setParams(mapa ? { v: v.id } : { v: v.id, vista: 'mapa' })}
              aria-pressed={mapa}
              className={cn('flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-[14px] font-bold', mapa ? 'bg-grafito text-white' : 'border border-line bg-surface')}
            >
              <MapIcon className="size-4" aria-hidden /> Mapa
            </button>
          </div>
          {mapa ? (
            <div className="flex h-[calc(100dvh-150px)] flex-col">
              <h1 className="mb-3 font-display text-[30px]">Mapa de trabajos</h1>
              <Mapa onSelect={select} className="min-h-0 flex-1" />
            </div>
          ) : carpeta ? (
            <Carpeta trabajo={carpeta} onBack={() => select(v.id)} />
          ) : (
            <>
              <div className="flex flex-wrap items-end gap-4">
                <div className="flex-1">
                  <p className="text-[13px] text-muted">
                    {TIPOS_VIVIENDA[v.tipo]} · {v.barrio}, {v.localidad}
                  </p>
                  <h1 className="font-display text-[34px]">
                    {v.direccion}
                    {v.unidad && <span className="text-muted">, {v.unidad}</span>}
                  </h1>
                </div>
                <div className="no-print flex flex-wrap gap-2">
                  <a href={mapsUrl(direccionCompleta(v) + ', Córdoba')} target="_blank" rel="noreferrer" className="flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-[13.5px] font-bold hover:bg-surface-2">
                    <MapPinned className="size-4" aria-hidden /> Google Maps
                  </a>
                  <button type="button" onClick={() => setPersonas(true)} className="flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface px-3 text-[13.5px] font-bold hover:bg-surface-2">
                    <Users className="size-4" aria-hidden /> Quién fue quién
                  </button>
                  <a href={`/imprimir/vivienda/${v.id}`} target="_blank" rel="noreferrer" className="flex h-10 items-center gap-2 rounded-xl bg-grafito px-3 text-[13.5px] font-bold text-white">
                    <Printer className="size-4" aria-hidden /> Informe de la vivienda
                  </a>
                </div>
              </div>
              <AnomaliasAbiertas viviendaId={v.id} onOpen={setAnomalia} className="mt-4" />

              <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
                <div className="flex flex-col gap-6">
                  {v.plano ? (
                    <section>
                      <SectionTitle>Plano y fotos</SectionTitle>
                      <Plano pins={fotos.map((f, i) => ({ id: f.id, x: f.pin!.x, y: f.pin!.y, label: String(i + 1), tone: f.etapa }))} onPin={setFoto} />
                      <ArchivosPlano className="mt-3" />
                    </section>
                  ) : (
                    <Card className="p-6 text-center">
                      <p className="text-[15px] font-bold">Sin plano cargado</p>
                      <p className="mt-1 text-[13px] text-muted">Se sube el DWG o el PDF y se marcan los tramos.</p>
                    </Card>
                  )}
                  <FichaTecnica viviendaId={v.id} />
                  <CatastroPanel viviendaId={v.id} hrefVivienda={hrefVivienda} />
                </div>
                <div className="flex flex-col gap-6">
                  <section>
                    <SectionTitle>¿A quién llamo?</SectionTitle>
                    <AQuienLlamo viviendaId={v.id} />
                  </section>
                  <section>
                    <SectionTitle>Historia</SectionTitle>
                    <Historia viviendaId={v.id} onOpenTrabajo={setTrabajo} onOpenAnomalia={setAnomalia} hrefVivienda={hrefVivienda} />
                  </section>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      <TrabajoDrawer
        id={trabajo}
        onClose={() => setTrabajo(null)}
        onCarpeta={(id) => {
          setTrabajo(null)
          setParams({ v: v.id, carpeta: id })
        }}
      />
      <Drawer open={personas} onClose={() => setPersonas(false)} title="Quién fue quién" className="max-w-xl">
        <Personas viviendaId={v.id} />
      </Drawer>
      <FotoViewer fotoId={foto} onClose={() => setFoto(null)} />
      <AnomaliaSheet id={anomalia} onClose={() => setAnomalia(null)} />
    </div>
  )
}
