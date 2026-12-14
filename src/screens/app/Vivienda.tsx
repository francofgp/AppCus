import { useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router'
import { FileText, Flame, Gauge, History, MapPinned, Pencil, Phone, Plus, Share2, ShieldAlert } from 'lucide-react'
import { AnomaliaSheet, AnomaliasAbiertas, NuevaAnomaliaSheet } from '@/components/bitacora/Anomalias'
import { CatastroPanel } from '@/components/bitacora/Catastro'
import { CompartirSheet } from '@/components/bitacora/Compartir'
import { ROLES, TIPOS_VIVIENDA } from '@/data/catalogo'
import { ARTEFACTOS } from '@/data/seed'
import type { Vivienda as TVivienda } from '@/data/types'
import { fmtRelativa } from '@/lib/dates'
import { TIPO_VIVIENDA_ICON } from '@/lib/textos'
import { actualizarVivienda, toast } from '@/state/actions'
import { cn, mapsUrl } from '@/lib/utils'
import { useDemo } from '@/state/store'
import { direccionCompleta, fotosDeVivienda, infoTipo, persona, trabajosDe, vinculosActuales, vivienda } from '@/state/selectors'
import { Screen, ScreenHeader } from '@/components/app/layout'
import { Historia } from '@/components/bitacora/Historia'
import { Personas } from '@/components/bitacora/Personas'
import { FichaTecnica } from '@/components/bitacora/FichaTecnica'
import { FotoViewer } from '@/components/bitacora/Fotos'
import { Plano } from '@/components/ui/Plano'
import { PendienteBadge } from '@/components/bitacora/common'
import { Button } from '@/components/ui/button'
import { Sheet } from '@/components/ui/overlay'
import { Chips, Field, inputClass } from '@/components/ui/primitives'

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

/** Corregir los datos de la vivienda: dirección, tipo, catastro, medidor. */
function EditarSheet({ v, open, onClose }: { v: TVivienda; open: boolean; onClose: () => void }) {
  const [d, setD] = useState(v)
  const set = (patch: Partial<TVivienda>) => setD((x) => ({ ...x, ...patch }))
  return (
    <Sheet open={open} onClose={onClose} title="Datos de la vivienda">
      <div className="flex flex-col gap-4">
        <Field label="Dirección">
          <input className={inputClass} value={d.direccion} onChange={(e) => set({ direccion: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Piso y depto.">
            <input className={inputClass} value={d.unidad ?? ''} onChange={(e) => set({ unidad: e.target.value || undefined })} placeholder="Ej: 3° B" />
          </Field>
          <Field label="Barrio">
            <input className={inputClass} value={d.barrio} onChange={(e) => set({ barrio: e.target.value })} />
          </Field>
        </div>
        <Field label="Localidad">
          <Chips label="Localidad" options={['Villa María', 'Villa Nueva'] as const} value={d.localidad} onChange={(localidad) => set({ localidad })} />
        </Field>
        <Field label="Tipo">
          <Chips label="Tipo" options={Object.values(TIPOS_VIVIENDA)} value={TIPOS_VIVIENDA[d.tipo]} onChange={(l) => set({ tipo: (Object.keys(TIPOS_VIVIENDA) as TVivienda['tipo'][]).find((k) => TIPOS_VIVIENDA[k] === l)! })} />
        </Field>
        <Field label="Nomenclatura catastral">
          <input className={inputClass} value={d.nomenclatura ?? ''} onChange={(e) => set({ nomenclatura: e.target.value || undefined })} placeholder="DD-PP-LL-CC-SS-MMM-PPP" />
        </Field>
        <Field label="Cuenta de Ecogas">
          <input className={inputClass} value={d.cuentaEcogas ?? ''} onChange={(e) => set({ cuentaEcogas: e.target.value || undefined })} placeholder="Figura en la factura" />
        </Field>
        <div className="grid grid-cols-[8rem_1fr] gap-2">
          <Field label="N° de medidor">
            <input className={inputClass} value={d.medidor?.numero ?? ''} onChange={(e) => set({ medidor: { numero: e.target.value, ubicacion: d.medidor?.ubicacion ?? '' } })} />
          </Field>
          <Field label="Dónde está">
            <input className={inputClass} value={d.medidor?.ubicacion ?? ''} onChange={(e) => set({ medidor: { numero: d.medidor?.numero ?? '', ubicacion: e.target.value } })} placeholder="Ej: gabinete en la vereda" />
          </Field>
        </div>
        <Field label="Nota">
          <textarea className={cn(inputClass, 'h-20 py-3')} value={d.nota ?? ''} onChange={(e) => set({ nota: e.target.value || undefined })} placeholder="Ej: tocar el timbre de atrás" />
        </Field>
        <Button
          variant="gas"
          block
          disabled={!d.direccion.trim()}
          onClick={() => {
            const { id: _id, ...patch } = d
            actualizarVivienda(v.id, { ...patch, direccion: d.direccion.trim(), medidor: d.medidor?.numero.trim() ? d.medidor : undefined })
            toast('Datos guardados', 'ok')
            onClose()
          }}
        >
          Guardar
        </Button>
      </div>
    </Sheet>
  )
}

function Dato({ icon: Icon, label, valor }: { icon: typeof Flame; label: string; valor: string }) {
  return (
    <div className="min-w-0 rounded-2xl bg-white/[0.07] p-2.5">
      <Icon className="size-4 text-gas" aria-hidden />
      <p className="mt-1.5 text-[11px] font-semibold tracking-wide text-white/60 uppercase">{label}</p>
      <p className="line-clamp-2 text-[13px] leading-snug font-bold">{valor}</p>
    </div>
  )
}

/** Lo que conviene saber al llegar: quién vive, cuándo fue lo último, los artefactos y el medidor. */
function Ficha({ v, onEditar }: { v: TVivienda; onEditar: () => void }) {
  const s = useDemo((st) => st)
  const Icon = TIPO_VIVIENDA_ICON[v.tipo]
  const ultimo = trabajosDe(s, v.id)[0]
  const artefactos = ARTEFACTOS.filter((a) => a.viviendaId === v.id && a.estado !== 'retirado')
  const m3h = artefactos.reduce((n, a) => n + a.potencia, 0) / 9300
  const hoy = vinculosActuales(s.vinculos, v.id).map((l) => ({ l, p: persona(s, l.personaId) }))
  const llamar = hoy.find((x) => x.l.rol === 'inquilino')?.p ?? hoy.find((x) => x.l.rol === 'propietario')?.p
  return (
    <div className="overflow-hidden rounded-[28px] bg-grafito text-white">
      <div className="cinta h-1.5" />
      <div className="p-4">
        <div className="flex items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gas text-grafito">
            <Icon className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-[24px] leading-tight">
              {v.direccion}
              {v.unidad && <span className="text-white/60">, {v.unidad}</span>}
            </p>
            <p className="mt-0.5 text-[13px] text-white/70">
              {TIPOS_VIVIENDA[v.tipo]} · {v.barrio}, {v.localidad} {v.pendiente && <PendienteBadge className="ml-1 align-middle" />}
            </p>
          </div>
          <button type="button" onClick={onEditar} aria-label="Editar los datos de la vivienda" className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-white/10 hover:bg-white/15">
            <Pencil className="size-4" />
          </button>
        </div>
        {hoy.length > 0 && (
          <p className="mt-3 text-[13px] leading-snug text-white/80">
            {hoy.map(({ l, p }, i) => (
              <span key={l.id}>
                {i > 0 && ' · '}
                {ROLES[l.rol]}: <b className="text-white">{p?.nombre}</b>
              </span>
            ))}
          </p>
        )}
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Dato icon={History} label="Último" valor={ultimo ? `${fmtRelativa(ultimo.fecha)} · ${infoTipo(ultimo.tipo, s).corto.toLowerCase()}` : 'nada todavía'} />
          <Dato icon={Flame} label="Artefactos" valor={artefactos.length ? `${artefactos.length} · ≈ ${m3h.toFixed(1).replace('.', ',')} m³/h` : 'sin cargar'} />
          <Dato icon={Gauge} label="Medidor" valor={v.medidor?.numero ?? 'sin cargar'} />
        </div>
        {v.nota && <p className="mt-3 rounded-xl bg-gas-soft px-3 py-2 text-[12.5px] text-grafito">{v.nota}</p>}
      </div>
      <div className="grid grid-cols-3 gap-px border-t border-white/10 bg-white/10 text-[13px] font-bold">
        <a href={mapsUrl(direccionCompleta(v) + ', Córdoba')} target="_blank" rel="noreferrer" className="flex h-12 items-center justify-center gap-1.5 bg-grafito hover:bg-grafito-2">
          <MapPinned className="size-4 text-gas" aria-hidden /> Maps
        </a>
        {llamar?.telefono ? (
          <a href={`tel:${llamar.telefono.replace(/\D/g, '')}`} className="flex h-12 items-center justify-center gap-1.5 bg-grafito hover:bg-grafito-2" aria-label={`Llamar a ${llamar.nombre}`}>
            <Phone className="size-4 text-gas" aria-hidden /> Llamar
          </a>
        ) : (
          <span className="flex h-12 items-center justify-center gap-1.5 bg-grafito text-white/60">
            <Phone className="size-4" aria-hidden /> Sin teléfono
          </span>
        )}
        <Link to={`/app/nuevo?vivienda=${v.id}`} className="flex h-12 items-center justify-center gap-1.5 bg-gas text-grafito">
          <Plus className="size-4" aria-hidden /> Trabajo
        </Link>
      </div>
    </div>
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
  const [sheet, setSheet] = useState<'compartir' | 'anomalia' | 'editar' | null>(null)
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
        <Ficha v={v} onEditar={() => setSheet('editar')} />
        <AnomaliasAbiertas viviendaId={v.id} onOpen={setAnomalia} className="mt-3" />

        <div role="tablist" aria-label="Secciones de la vivienda" className="sticky top-[calc(var(--sat,0px)+58px)] z-10 -mx-4 mt-4 flex gap-1 bg-bg/90 px-4 py-2 backdrop-blur-xl">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setParams({ tab: t.id }, { replace: true })}
              className={cn('h-10 min-w-0 flex-1 cursor-pointer rounded-xl px-1 text-[13px] font-bold transition-colors', tab === t.id ? 'bg-grafito text-white' : 'bg-surface-2 text-grafito-3 hover:bg-line')}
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
      <EditarSheet key={`${v.id}-${sheet === 'editar'}`} v={v} open={sheet === 'editar'} onClose={() => setSheet(null)} />
    </Screen>
  )
}
