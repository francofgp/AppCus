import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { BadgeCheck, Calculator, Camera, CheckCircle2, ChevronRight, Eye, Gauge, Monitor, Package, Plus, Receipt, ShieldAlert, Trash2 } from 'lucide-react'
import { AnomaliaBadges, AnomaliaSheet, NuevaAnomaliaSheet } from '@/components/bitacora/Anomalias'
import { ESTADOS_PRESUPUESTO, ROLES } from '@/data/catalogo'
import type { PasoId } from '@/data/types'
import { fmtFecha } from '@/lib/dates'
import { cn, formatARS } from '@/lib/utils'
import { quitarMaterial, terminarTrabajo, toast, toggleTrabajoPublico } from '@/state/actions'
import { useDemo } from '@/state/store'
import { credencialesDe, direccionCompleta, necesitaTramite, persona, totalesPresupuesto, vinculosEn, vivienda } from '@/state/selectors'
import { Screen, ScreenHeader, SignalChip } from '@/components/app/layout'
import { PendienteBadge, RespaldoBadge, TipoIcon } from '@/components/bitacora/common'
import { matriculaTexto, quienHizo, tipoLabel } from '@/lib/textos'
import { FotoGrid } from '@/components/bitacora/Fotos'
import { TramitePasos } from '@/components/bitacora/Tramite'
import { CamaraSheet, MaterialSheet, PasoSheet, PruebaSheet } from '@/components/bitacora/TrabajoSheets'
import { ArchivosTrabajo } from '@/components/bitacora/Archivos'
import { AdjuntarCredencialesSheet } from '@/components/bitacora/Credenciales'
import { Button } from '@/components/ui/button'
import { Avatar, Badge, Card, SectionTitle, Switch } from '@/components/ui/primitives'

export function Trabajo() {
  const { id = '' } = useParams()
  const s = useDemo((st) => st)
  const t = s.trabajos.find((x) => x.id === id)
  const [sheet, setSheet] = useState<'camara' | 'material' | 'prueba' | 'credenciales' | null>(null)
  const [paso, setPaso] = useState<PasoId | null>(null)
  const [anomalia, setAnomalia] = useState<string | null>(null)
  const [nuevaAnomalia, setNuevaAnomalia] = useState(false)
  if (!t) return <Navigate to="/app" replace />
  const anomalias = s.anomalias.filter((a) => a.trabajoId === t.id)
  const v = vivienda(s, t.viviendaId)!
  const firmante = persona(s, t.firmanteId)
  const enEseMomento = vinculosEn(s.vinculos, t.viviendaId, t.fecha)
  const presupuestos = t.presupuestoIds.flatMap((pid) => s.presupuestos.filter((p) => p.id === pid))
  const credenciales = credencialesDe(s).filter((c) => t.credenciales?.includes(c.id))
  const enCurso = t.estado === 'en_curso'

  return (
    <Screen>
      <ScreenHeader back={`/app/vivienda/${v.id}`} title={tipoLabel(t)} right={enCurso ? <SignalChip /> : undefined} />
      <div className="flex flex-col gap-5 px-4">
        <div>
          <div className="flex items-start gap-3">
            <TipoIcon tipo={t.tipo} className="size-12" />
            <div className="min-w-0 flex-1">
              <h2 className="text-[19px] leading-snug font-extrabold">{t.titulo}</h2>
              <Link to={`/app/vivienda/${v.id}`} className="mt-0.5 block text-[13.5px] text-muted underline-offset-2 hover:underline">
                {direccionCompleta(v)}
              </Link>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {enCurso ? <Badge tone="dark">En curso desde {fmtFecha(t.fecha)}</Badge> : <Badge>{t.fin ? `${fmtFecha(t.fecha)} – ${fmtFecha(t.fin)}` : fmtFecha(t.fecha)}</Badge>}
            <RespaldoBadge respaldo={t.respaldo} />
            {t.pendiente && <PendienteBadge />}
          </div>
          <p className="mt-3 text-[14.5px] leading-relaxed text-grafito-3">{t.descripcion}</p>
          {t.ambientes.length > 0 && (
            <p className="mt-2 flex flex-wrap gap-1.5">
              {t.ambientes.map((a) => (
                <Badge key={a}>{a}</Badge>
              ))}
            </p>
          )}
        </div>

        <Card className="divide-y divide-line">
          <div className="flex items-center gap-3 p-3">
            <Avatar name={quienHizo(t)} tone={t.hizo.quien === 'yo' ? 'gas' : 'neutral'} />
            <div className="flex-1">
              <p className="text-[12px] font-bold text-muted uppercase">Lo hizo</p>
              <p className="text-[15px] font-bold">{quienHizo(t)}</p>
            </div>
          </div>
          {firmante && (
            <div className="flex items-center gap-3 p-3">
              <Avatar name={firmante.nombre} tone="dark" />
              <div className="flex-1">
                <p className="text-[12px] font-bold text-muted uppercase">Firmó</p>
                <p className="text-[15px] font-bold">{firmante.nombre}</p>
                <p className="text-[12.5px] text-muted">{matriculaTexto(firmante)}</p>
              </div>
            </div>
          )}
          {enEseMomento.length > 0 && (
            <div className="p-3">
              <p className="text-[12px] font-bold text-muted uppercase">En ese momento</p>
              <ul className="mt-1 flex flex-col gap-0.5 text-[14px]">
                {enEseMomento.map((l) => (
                  <li key={l.id}>
                    <span className="text-muted">{ROLES[l.rol]}:</span> <b>{persona(s, l.personaId)?.nombre}</b>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>

        {necesitaTramite(t) && t.tramite && (
          <section>
            <SectionTitle>Trámite en Ecogas</SectionTitle>
            <Card className="p-4">
              <TramitePasos trabajo={t} onPaso={setPaso} />
              <button type="button" onClick={() => setSheet('credenciales')} className="mt-4 flex w-full cursor-pointer items-center gap-2 rounded-2xl border border-line px-3 py-2.5 text-left text-[13.5px] font-semibold">
                <BadgeCheck className="size-4 shrink-0" aria-hidden />
                <span className="flex-1">{credenciales.length ? `Credenciales: ${credenciales.map((c) => c.nombre).join(', ')}` : 'Adjuntar mis credenciales (matrícula, termofusión, DNI)'}</span>
                <ChevronRight className="size-4 text-muted" aria-hidden />
              </button>
              {enCurso && (
                <Link to={`/escritorio?v=${v.id}&carpeta=${t.id}`} className="mt-4 flex items-center gap-2 rounded-2xl bg-surface-2 px-3 py-2.5 text-[13.5px] font-semibold">
                  <Monitor className="size-4 shrink-0" aria-hidden />
                  <span className="flex-1">Armar la carpeta para subir en la PC</span>
                  <ChevronRight className="size-4 text-muted" aria-hidden />
                </Link>
              )}
            </Card>
          </section>
        )}

        <section>
          <SectionTitle
            action={
              <button type="button" onClick={() => setSheet('camara')} className="flex cursor-pointer items-center gap-1 text-[13px] font-bold text-grafito underline-offset-2 hover:underline">
                <Camera className="size-4" aria-hidden /> Agregar
              </button>
            }
          >
            Fotos
          </SectionTitle>
          <FotoGrid trabajoId={t.id} />
          {enCurso && (
            <Button variant="gas" size="lg" block className="mt-3" onClick={() => setSheet('camara')}>
              <Camera className="size-5" aria-hidden /> Sacar foto
            </Button>
          )}
        </section>

        <section>
          <SectionTitle>Archivos</SectionTitle>
          <ArchivosTrabajo trabajoId={t.id} />
        </section>

        <section>
          <SectionTitle
            action={
              <button type="button" onClick={() => setSheet('material')} className="flex cursor-pointer items-center gap-1 text-[13px] font-bold text-grafito underline-offset-2 hover:underline">
                <Plus className="size-4" aria-hidden /> Agregar
              </button>
            }
          >
            Materiales y accesorios
          </SectionTitle>
          {t.materiales.length ? (
            <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-surface">
              {t.materiales.map((m, i) => (
                <li key={`${m.desc}-${i}`} className="flex items-center gap-3 px-3 py-2.5">
                  <Package className="size-4 shrink-0 text-muted" aria-hidden />
                  <span className="flex-1 text-[14px]">{m.desc}</span>
                  <span className="text-[14px] font-bold tabular">
                    {m.cant} {m.unidad}
                  </span>
                  {enCurso && (
                    <button type="button" onClick={() => quitarMaterial(t.id, i)} aria-label={`Quitar ${m.desc}`} className="grid size-8 cursor-pointer place-items-center rounded-full text-muted hover:bg-surface-2">
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-2xl border border-dashed border-line px-3 py-4 text-[14px] text-muted">Sin materiales cargados.</p>
          )}
          {enCurso && (
            <Link to={`/app/calculadora?trabajo=${t.id}`} className="mt-2 flex items-center gap-2 rounded-2xl bg-surface-2 px-3 py-2.5 text-[13.5px] font-semibold">
              <Calculator className="size-4 shrink-0" aria-hidden />
              <span className="flex-1">Calcular con tramos y accesorios, y armar el pedido</span>
              <ChevronRight className="size-4 text-muted" aria-hidden />
            </Link>
          )}
        </section>

        <section>
          <SectionTitle
            action={
              <button type="button" onClick={() => setNuevaAnomalia(true)} className="flex cursor-pointer items-center gap-1 text-[13px] font-bold text-danger underline-offset-2 hover:underline">
                <ShieldAlert className="size-4" aria-hidden /> Registrar
              </button>
            }
          >
            Anomalías
          </SectionTitle>
          {anomalias.length ? (
            <ul className="flex flex-col gap-2">
              {anomalias.map((a) => (
                <li key={a.id}>
                  <button type="button" onClick={() => setAnomalia(a.id)} className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-line bg-surface p-3 text-left press-card">
                    <ShieldAlert className={cn('size-5 shrink-0', a.estado === 'resuelta' ? 'text-ok' : 'text-danger')} aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-bold">{a.tipo}</span>
                      <span className="mt-1 flex flex-wrap gap-1.5">
                        <AnomaliaBadges a={a} />
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-2xl border border-dashed border-line px-3 py-4 text-[14px] text-muted">Nada raro. Si encontrás algo (llama amarilla, ventilación tapada), registralo.</p>
          )}
        </section>

        <section>
          <SectionTitle>Prueba de hermeticidad</SectionTitle>
          {t.prueba ? (
            <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
              <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', t.prueba.resultado === 'ok' ? 'bg-ok-soft text-ok' : 'bg-danger-soft text-danger')}>
                <Gauge className="size-5" aria-hidden />
              </span>
              <div>
                <p className="text-[14px] font-bold">
                  {t.prueba.presion} · {t.prueba.minutos} min · {t.prueba.resultado === 'ok' ? 'sin caída' : 'con caída'}
                </p>
                <p className="text-[12.5px] text-muted">{fmtFecha(t.prueba.fecha)}</p>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => setSheet('prueba')} className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-line px-3 py-3.5 text-left text-[14px] font-semibold hover:border-grafito-3">
              <Gauge className="size-5 text-muted" aria-hidden /> Registrar la prueba
            </button>
          )}
        </section>

        <section>
          <SectionTitle
            action={
              <Link to={`/app/presupuesto/nuevo?vivienda=${v.id}&trabajo=${t.id}`} className="flex items-center gap-1 text-[13px] font-bold text-grafito underline-offset-2 hover:underline">
                <Plus className="size-4" aria-hidden /> Nuevo
              </Link>
            }
          >
            Presupuestos
          </SectionTitle>
          {presupuestos.length ? (
            <ul className="flex flex-col gap-2">
              {presupuestos.map((p) => (
                <li key={p.id}>
                  <Link to={`/app/presupuesto/${p.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 press-card">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2">
                      <Receipt className="size-5" aria-hidden />
                    </span>
                    <div className="flex-1">
                      <p className="text-[14px] font-bold">
                        Presupuesto N° {p.numero}
                        {p.revision > 1 && ` · rev. ${p.revision}`}
                      </p>
                      <p className="text-[12.5px] text-muted">{ESTADOS_PRESUPUESTO[p.estado]}</p>
                    </div>
                    <span className="text-[14px] font-bold tabular">{formatARS(totalesPresupuesto(p).total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-2xl border border-dashed border-line px-3 py-4 text-[14px] text-muted">Sin presupuestos presentados.</p>
          )}
        </section>

        <label className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-3">
          <span className="flex items-center gap-2.5">
            <Eye className="size-5 text-muted" aria-hidden />
            <span>
              <span className="block text-[14px] font-bold">Mostrar en mi perfil</span>
              <span className="block text-[12.5px] text-muted">Con las fotos que marques. Sin dirección ni nombres.</span>
            </span>
          </span>
          <Switch checked={t.publico} onChange={() => toggleTrabajoPublico(t.id)} label="Mostrar en mi perfil" />
        </label>

        {enCurso && (
          <Button
            variant="outline"
            block
            onClick={() => {
              terminarTrabajo(t.id)
              toast('Trabajo terminado. Queda en la historia de la vivienda.', 'ok')
            }}
          >
            <CheckCircle2 className="size-5" aria-hidden /> Terminar trabajo
          </Button>
        )}
      </div>

      <CamaraSheet trabajo={t} open={sheet === 'camara'} onClose={() => setSheet(null)} />
      <MaterialSheet trabajoId={t.id} open={sheet === 'material'} onClose={() => setSheet(null)} />
      <PruebaSheet trabajoId={t.id} open={sheet === 'prueba'} onClose={() => setSheet(null)} />
      <PasoSheet trabajoId={t.id} paso={paso} onClose={() => setPaso(null)} />
      <AdjuntarCredencialesSheet key={`${t.id}-${sheet === 'credenciales'}`} trabajo={t} open={sheet === 'credenciales'} onClose={() => setSheet(null)} />
      <AnomaliaSheet id={anomalia} onClose={() => setAnomalia(null)} />
      <NuevaAnomaliaSheet viviendaId={t.viviendaId} trabajoId={t.id} ambiente={t.ambientes[0]} open={nuevaAnomalia} onClose={() => setNuevaAnomalia(false)} />
    </Screen>
  )
}
