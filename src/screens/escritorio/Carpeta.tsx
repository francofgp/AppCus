import { useState } from 'react'
import { AdjuntarCredencialesSheet, CredencialCard } from '@/components/bitacora/Credenciales'
import { ArchivosTrabajo } from '@/components/bitacora/Archivos'
import { AlertTriangle, ArrowLeft, Check, Copy, Download, Info } from 'lucide-react'
import { ubicacionFoto } from '@/data/catalogo'
import { ARTEFACTOS } from '@/data/seed'
import type { Foto, PasoId, Trabajo } from '@/data/types'
import { cn, formatNumber, normalize } from '@/lib/utils'
import { toast } from '@/state/actions'
import { useDemo } from '@/state/store'
import { credencialesDe, conRol, direccionCompleta, persona, vinculosEn, vivienda } from '@/state/selectors'
import { matriculaTexto } from '@/lib/textos'
import { EtapaBadge, FotoThumb, FotoViewer } from '@/components/bitacora/Fotos'
import { TramitePasos } from '@/components/bitacora/Tramite'
import { PasoSheet } from '@/components/bitacora/TrabajoSheets'
import { Plano } from '@/components/ui/Plano'
import { REQUERIDOS_PARCIAL, TRAMOS, TRAMO_INFO, type Tramo } from '@/data/plano'
import { FotoArte } from '@/components/ui/FotoArte'
import { Badge, Card, DemoTag } from '@/components/ui/primitives'

const archivo = (f: Foto, i: number) => `${f.tramo ?? 'X'}-${String(i + 1).padStart(2, '0')}-${normalize(f.ambiente).replace(/\s+/g, '-')}.jpg`

function Dato({ label, value }: { label: string; value: string }) {
  const [ok, setOk] = useState(false)
  return (
    <div className="flex items-center gap-3 py-2.5">
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-bold text-muted uppercase">{label}</p>
        <p className="text-[14.5px] font-semibold">{value}</p>
      </div>
      <button
        type="button"
        aria-label={`Copiar ${label}`}
        onClick={() => {
          void navigator.clipboard?.writeText(value)
          setOk(true)
          setTimeout(() => setOk(false), 1200)
        }}
        className="grid size-9 cursor-pointer place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-fg"
      >
        {ok ? <Check className="size-4 text-ok" /> : <Copy className="size-4" />}
      </button>
    </div>
  )
}

export function Carpeta({ trabajo, onBack }: { trabajo: Trabajo; onBack: () => void }) {
  const s = useDemo((st) => st)
  const v = vivienda(s, trabajo.viviendaId)!
  const fotos = s.fotos.filter((f) => f.trabajoId === trabajo.id)
  const [foto, setFoto] = useState<string | null>(null)
  const [paso, setPaso] = useState<PasoId | null>(null)
  const [highlight, setHighlight] = useState<Tramo>()
  const [credOpen, setCredOpen] = useState(false)
  const credenciales = credencialesDe(s).filter((c) => trabajo.credenciales?.includes(c.id))
  const firmante = persona(s, trabajo.firmanteId)
  const cliente = persona(s, conRol(vinculosEn(s.vinculos, v.id, trabajo.fecha), 'propietario')[0]?.personaId)
  const pig = trabajo.tramite?.find((p) => p.id === 'pig')
  const kcal = ARTEFACTOS.filter((a) => a.viviendaId === v.id && a.estado !== 'retirado').reduce((sum, a) => sum + a.potencia, 0)
  const ordenadas = TRAMOS.flatMap((t) => fotos.filter((f) => f.tramo === t))
  // Los tramos y los requeridos son del plano de ejemplo: solo valen si la vivienda tiene ese plano.
  const conPlano = !!v.plano
  const requeridos: Tramo[] = conPlano ? REQUERIDOS_PARCIAL : []
  const faltan = requeridos.filter((t) => !fotos.some((f) => f.tramo === t && f.etapa !== 'antes'))
  const sinTramo = fotos.filter((f) => !f.tramo)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={onBack} className="flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-surface px-3 text-[13.5px] font-bold hover:bg-surface-2">
          <ArrowLeft className="size-4" aria-hidden /> {v.direccion}
        </button>
        <div className="flex-1">
          <p className="text-[12px] font-extrabold tracking-[0.12em] text-muted uppercase">Carpeta para Ecogas</p>
          <h2 className="font-display text-[28px]">{trabajo.titulo}</h2>
        </div>
        <button
          type="button"
          onClick={() => toast('En la app de verdad baja un .zip con las fotos nombradas por tramo y el plano.')}
          className="flex h-11 cursor-pointer items-center gap-2 rounded-2xl bg-gas px-4 text-[14px] font-bold text-grafito"
        >
          <Download className="size-4" aria-hidden /> Descargar todo <DemoTag className="bg-grafito/10 text-grafito">DEMO</DemoTag>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-5">
          {!conPlano && (
            <Card className="p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="text-[16px] font-bold">Parcial por fotos</h3>
                <Badge tone="warn">Falta el plano</Badge>
              </div>
              <p className="text-[14px] leading-snug text-grafito-3">
                Esta vivienda no tiene plano cargado. Subí el DWG o el PDF y marcá los tramos: el parcial por fotos se arma recorriendo la cañería desde el medidor, tramo por tramo.
              </p>
              {fotos.length > 0 ? (
                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {fotos.map((f) => (
                    <FotoThumb key={f.id} foto={f} onClick={() => setFoto(f.id)} />
                  ))}
                </div>
              ) : (
                <p className="mt-3 rounded-2xl border border-dashed border-line px-3 py-4 text-[14px] text-muted">Todavía no hay fotos de este trabajo.</p>
              )}
            </Card>
          )}
          {conPlano && (
          <Card className="p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="text-[16px] font-bold">Parcial por fotos: del medidor hacia los artefactos</h3>
              {faltan.length ? <Badge tone="warn">Faltan {faltan.length} tramo{faltan.length > 1 ? 's' : ''}</Badge> : <Badge tone="ok">Lista para subir</Badge>}
            </div>
            <Plano
              highlight={highlight}
              pins={ordenadas.filter((f) => f.pin).map((f) => ({ id: f.id, x: f.pin!.x, y: f.pin!.y, label: String(ordenadas.indexOf(f) + 1), tone: f.etapa }))}
              onPin={setFoto}
            />
            <ol className="mt-4 flex flex-col gap-3">
              {TRAMOS.map((t) => {
                const list = fotos.filter((f) => f.tramo === t)
                const requerido = requeridos.includes(t)
                const falta = faltan.includes(t)
                return (
                  <li key={t} onMouseEnter={() => setHighlight(t)} onMouseLeave={() => setHighlight(undefined)} className={cn('rounded-2xl border p-3 transition-colors', falta ? 'border-warn/40 bg-warn-soft/50' : 'border-line bg-surface')}>
                    <div className="flex items-center gap-2.5">
                      <span className={cn('grid size-7 place-items-center rounded-full border-2 text-[12px] font-extrabold', TRAMO_INFO[t].nuevo ? 'border-plano bg-plano text-white' : 'border-plano text-plano')}>{t}</span>
                      <p className="flex-1 text-[14px] font-semibold">{TRAMO_INFO[t].texto}</p>
                      {requerido ? falta ? <Badge tone="warn">Falta foto con la cañería</Badge> : <Badge tone="ok">OK</Badge> : <Badge>Opcional</Badge>}
                    </div>
                    {list.length > 0 && (
                      <div className="mt-2.5 grid grid-cols-4 gap-2">
                        {list.map((f) => (
                          <div key={f.id}>
                            <FotoThumb foto={f} onClick={() => setFoto(f.id)} />
                            <p className="mt-1 truncate font-mono text-[10.5px] text-muted">{archivo(f, ordenadas.indexOf(f))}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </li>
                )
              })}
            </ol>
            {sinTramo.length > 0 && (
              <p className="mt-3 flex items-center gap-2 text-[13px] text-muted">
                <AlertTriangle className="size-4 text-warn" aria-hidden /> {sinTramo.length} foto{sinTramo.length > 1 ? 's' : ''} sin tramo: no van al parcial.
              </p>
            )}
          </Card>
          )}
          <p className="flex gap-2 rounded-2xl bg-surface-2 p-3 text-[12.5px] leading-snug text-muted">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            El orden (desde el medidor) y marcar cada tramo en el plano es lo que piden las distribuidoras que lo publican. El formato y el tamaño de las fotos que pide Ecogas, a confirmar.
          </p>
        </div>

        <div className="flex flex-col gap-5">
          <Card className="p-4">
            <h3 className="mb-3 text-[16px] font-bold">Trámite</h3>
            <TramitePasos trabajo={trabajo} onPaso={setPaso} />
          </Card>
          <Card className="p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-[16px] font-bold">Credenciales</h3>
              <button type="button" onClick={() => setCredOpen(true)} className="cursor-pointer text-[13px] font-bold text-grafito underline-offset-2 hover:underline">
                {credenciales.length ? 'Cambiar' : 'Elegir'}
              </button>
            </div>
            {credenciales.length ? (
              <div className="grid grid-cols-2 gap-2">
                {credenciales.map((c) => (
                  <CredencialCard key={c.id} c={c} />
                ))}
              </div>
            ) : (
              <p className="text-[13px] text-muted">Matrícula, certificado de termofusión de la marca que se instaló y DNI. Se cargan una vez en el perfil.</p>
            )}
          </Card>
          <Card className="p-4">
            <h3 className="mb-3 text-[16px] font-bold">Archivos</h3>
            <ArchivosTrabajo trabajoId={trabajo.id} />
          </Card>
          <Card className="px-4 py-2">
            <h3 className="pt-2 text-[16px] font-bold">Datos para el formulario</h3>
            <p className="text-[12.5px] text-muted">Copialos y pegalos en la Autogestión de Ecogas.</p>
            <div className="mt-1 divide-y divide-line">
              <Dato label="Dirección" value={direccionCompleta(v)} />
              {cliente && <Dato label="Cliente (firma el formulario)" value={cliente.nombre} />}
              {firmante && <Dato label="Matriculado" value={`${firmante.nombre} · ${matriculaTexto(firmante)}`} />}
              {pig?.numero && <Dato label="PIG aprobado" value={pig.numero} />}
              {v.cuentaEcogas && <Dato label="Cuenta Ecogas" value={v.cuentaEcogas} />}
              {kcal > 0 && <Dato label="Consumo total de artefactos" value={`${formatNumber(kcal)} kcal/h`} />}
              {trabajo.materiales.length > 0 && <Dato label="Materiales" value={trabajo.materiales.map((m) => `${m.desc}: ${m.cant} ${m.unidad}`).join(' · ')} />}
            </div>
          </Card>
          <Card className="p-4">
            <h3 className="mb-2 text-[16px] font-bold">Todas las fotos del trabajo</h3>
            <ul className="flex flex-col gap-2">
              {fotos.map((f) => (
                <li key={f.id}>
                  <button type="button" onClick={() => setFoto(f.id)} className="flex w-full cursor-pointer items-center gap-3 rounded-xl p-1.5 text-left hover:bg-surface-2">
                    <span className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-surface-2">
                      <FotoArte foto={f} decorativa />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-semibold">{ubicacionFoto(f)}</span>
                      <span className="block text-[12px] text-muted">
                        {f.hora} h {f.tramo ? `· tramo ${f.tramo}` : '· sin tramo'}
                      </span>
                    </span>
                    <EtapaBadge etapa={f.etapa} />
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
      <FotoViewer fotoId={foto} onClose={() => setFoto(null)} />
      <PasoSheet trabajoId={trabajo.id} paso={paso} onClose={() => setPaso(null)} />
      <AdjuntarCredencialesSheet key={`${trabajo.id}-${credOpen}`} trabajo={trabajo} open={credOpen} onClose={() => setCredOpen(false)} />
    </div>
  )
}
