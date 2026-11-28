import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ArrowLeft, Building, ChevronRight, FileText, Home, Lock, MessageSquarePlus, Phone, ShieldCheck } from 'lucide-react'
import { YO } from '@/data/seed'
import { fmtFecha, fmtMes, today } from '@/lib/dates'
import { matriculaTexto, quienHizo, tipoLabel } from '@/lib/textos'
import { useIsDesktop } from '@/lib/useIsDesktop'
import { cn } from '@/lib/utils'
import { actualizarTelefono, crearSolicitud, resolverAcceso, toast } from '@/state/actions'
import { useDemo } from '@/state/store'
import { conRol, direccionCompleta, fotosDeVivienda, legajo, persona, trabajosDe, vinculosActuales, vivienda } from '@/state/selectors'
import { DemoBar } from '@/components/shell/DemoBar'
import { ScreenRoot, Sheet } from '@/components/ui/overlay'
import { Button } from '@/components/ui/button'
import { Plano } from '@/components/ui/Plano'
import { Avatar, Badge, Card, Chips, Field, SectionTitle, Wordmark, inputClass } from '@/components/ui/primitives'
import { Historia } from '@/components/bitacora/Historia'
import { FichaTecnica } from '@/components/bitacora/FichaTecnica'
import { FotoGrid, FotoViewer } from '@/components/bitacora/Fotos'
import { AnomaliaSheet, AnomaliasAbiertas } from '@/components/bitacora/Anomalias'
import { TramitePasos } from '@/components/bitacora/Tramite'

type Como = 'propietario' | 'inmobiliaria'
const PERSONA: Record<Como, string> = { propietario: 'p-gimenez', inmobiliaria: 'p-puente' }

/** El trabajo visto por el dueño: todo, pero sin poder tocar nada. */
function TrabajoLectura({ id, onClose }: { id: string | null; onClose: () => void }) {
  const s = useDemo((st) => st)
  const t = s.trabajos.find((x) => x.id === id)
  const firmante = persona(s, t?.firmanteId)
  return (
    <Sheet open={!!t} onClose={onClose} title={t ? tipoLabel(t) : 'Trabajo'}>
      {t && (
        <div className="flex flex-col gap-4">
          <div>
            <p className="text-[18px] leading-snug font-extrabold">{t.titulo}</p>
            <p className="text-[13px] text-muted">
              {fmtFecha(t.fecha)} · Lo hizo {quienHizo(t)}
              {firmante && ` · Firmó ${firmante.nombre} (${matriculaTexto(firmante)})`}
            </p>
          </div>
          <p className="text-[14.5px] leading-relaxed">{t.descripcion}</p>
          {t.tramite && <TramitePasos trabajo={t} />}
          <FotoGrid trabajoId={t.id} soloLectura />
          {t.prueba && (
            <p className="rounded-2xl bg-ok-soft p-3 text-[13.5px] text-ok">
              Prueba de hermeticidad: {t.prueba.presion} durante {t.prueba.minutos} min, {t.prueba.resultado === 'ok' ? 'sin caída' : 'con caída'} ({fmtFecha(t.prueba.fecha)}).
            </p>
          )}
        </div>
      )}
    </Sheet>
  )
}

const TIPOS_AVISO = ['Vendí la casa', 'Entró un inquilino nuevo', 'Una nota para el gasista'] as const

function AvisarSheet({ viviendaId, deId, open, onClose }: { viviendaId: string; deId: string; open: boolean; onClose: () => void }) {
  const [tipo, setTipo] = useState<(typeof TIPOS_AVISO)[number]>('Vendí la casa')
  const [nombre, setNombre] = useState('')
  const [desde, setDesde] = useState(today())
  const [texto, setTexto] = useState('')
  const nota = tipo === 'Una nota para el gasista'
  return (
    <Sheet open={open} onClose={onClose} title="Avisarle al gasista">
      <div className="flex flex-col gap-4">
        <p className="-mt-2 text-[13.5px] text-muted">El gasista lo confirma y queda en la historia. Lo que ya está cargado no se modifica.</p>
        <Chips label="Qué pasó" options={TIPOS_AVISO} value={tipo} onChange={setTipo} />
        {nota ? (
          <Field label="Nota">
            <textarea className={cn(inputClass, 'h-24 py-3')} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Ej: el calefactor del living hace ruido" />
          </Field>
        ) : (
          <>
            <Field label={tipo === 'Vendí la casa' ? 'Nuevo dueño' : 'Inquilino'}>
              <input className={inputClass} value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre y apellido" />
            </Field>
            <Field label="Desde">
              <input type="date" className={inputClass} value={desde} max={today()} onChange={(e) => setDesde(e.target.value)} />
            </Field>
          </>
        )}
        <Button
          variant="gas"
          block
          disabled={nota ? !texto.trim() : !nombre.trim()}
          onClick={() => {
            crearSolicitud(
              nota
                ? { viviendaId, deId, tipo: 'nota', texto: texto.trim() }
                : { viviendaId, deId, tipo: tipo === 'Vendí la casa' ? 'venta' : 'inquilino', texto: `${tipo}: ${nombre.trim()}, desde el ${fmtFecha(desde)}.`, nombre: nombre.trim(), desde },
            )
            toast('Aviso enviado al gasista', 'ok')
            setNombre('')
            setTexto('')
            onClose()
          }}
        >
          Enviar aviso
        </Button>
      </div>
    </Sheet>
  )
}

function Detalle({ viviendaId, como, onBack }: { viviendaId: string; como: Como; onBack: () => void }) {
  const s = useDemo((st) => st)
  const v = vivienda(s, viviendaId)!
  const yo = persona(s, PERSONA[como])!
  const gasista = persona(s, YO)!
  const { aprobados } = legajo(s, v.id)
  const actuales = vinculosActuales(s.vinculos, v.id)
  const pedidos = s.accesos.filter((a) => a.viviendaId === v.id && a.estado === 'pendiente')
  const fotos = fotosDeVivienda(s, v.id).filter((f) => f.pin)
  const [trabajo, setTrabajo] = useState<string | null>(null)
  const [anomalia, setAnomalia] = useState<string | null>(null)
  const [foto, setFoto] = useState<string | null>(null)
  const [avisar, setAvisar] = useState(false)
  const [tel, setTel] = useState(yo.telefono ?? '')

  return (
    <div className="flex flex-col gap-6">
      <button type="button" onClick={onBack} className="flex w-fit cursor-pointer items-center gap-1.5 text-[14px] font-bold">
        <ArrowLeft className="size-4" aria-hidden /> Mis propiedades
      </button>
      <div>
        <h2 className="font-display text-[32px]">{direccionCompleta(v)}</h2>
        <p className="mt-1 text-[14px] text-muted">
          {actuales.map((l) => `${l.rol === 'propietario' ? 'Dueño' : l.rol === 'inquilino' ? 'Inquilino' : 'Inmobiliaria'}: ${persona(s, l.personaId)?.nombre}`).join(' · ')}
        </p>
      </div>
      <p className="flex items-start gap-2 rounded-2xl bg-surface-2 p-3 text-[13px] leading-snug text-grafito-3">
        <Lock className="mt-0.5 size-4 shrink-0" aria-hidden /> Ves lo que cargó tu gasista. No podés subir archivos ni cambiar lo cargado: si algo cambió, avisale.
      </p>
      <AnomaliasAbiertas viviendaId={v.id} onOpen={setAnomalia} />

      <div className="grid gap-3 sm:grid-cols-2">
        <Card className="p-4">
          <p className="text-[12px] font-extrabold tracking-[0.1em] text-muted uppercase">Número de Ecogas</p>
          {aprobados[0] ? (
            <>
              <p className="mt-1 font-display text-[22px]">{aprobados[0].paso.numero}</p>
              <p className="text-[12.5px] text-muted">
                {fmtMes(aprobados[0].paso.fecha ?? aprobados[0].trabajo.fecha)} · lo pide Ecogas para el alta o la rehabilitación
              </p>
            </>
          ) : (
            <p className="mt-1 text-[14px] text-muted">Todavía no hay un trámite aprobado cargado.</p>
          )}
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <Avatar name={gasista.nombre} tone="gas" />
          <div className="flex-1">
            <p className="text-[12px] font-extrabold tracking-[0.1em] text-muted uppercase">Tu gasista</p>
            <p className="text-[15px] font-bold">{gasista.nombre}</p>
          </div>
          <a href={`tel:${gasista.telefono?.replace(/\D/g, '')}`} aria-label={`Llamar a ${gasista.nombre}`} className="grid size-10 place-items-center rounded-full bg-gas text-grafito">
            <Phone className="size-4" />
          </a>
        </Card>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant="primary" onClick={() => setAvisar(true)}>
          <MessageSquarePlus className="size-4" aria-hidden /> Avisar un cambio
        </Button>
        <a href={`/imprimir/vivienda/${v.id}`} target="_blank" rel="noreferrer" className="flex h-12 items-center gap-2 rounded-2xl border border-line bg-surface px-4 text-[15px] font-semibold">
          <FileText className="size-4" aria-hidden /> Informe en PDF
        </a>
      </div>

      {pedidos.length > 0 && (
        <section>
          <SectionTitle>Pedidos de acceso</SectionTitle>
          <ul className="flex flex-col gap-2">
            {pedidos.map((a) => (
              <li key={a.id} className="rounded-2xl border border-line bg-surface p-3">
                <p className="text-[14px]">
                  <b>{a.nombre}</b> (gasista) {a.tipo === 'traspaso' ? `se haría cargo de la casa: ${gasista.nombre} le pasaría la carpeta` : 'pide ver la carpeta de la casa'}.
                </p>
                {como === 'propietario' ? (
                  <div className="mt-2 flex gap-2">
                    <Button size="sm" variant="gas" onClick={() => resolverAcceso(a.id, true)}>
                      Aprobar
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => resolverAcceso(a.id, false)}>
                      Rechazar
                    </Button>
                  </div>
                ) : (
                  <p className="mt-1 text-[12.5px] text-muted">Lo aprueba el dueño.</p>
                )}
                <Badge tone="gas" className="mt-2">
                  Idea a futuro
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <section>
          <SectionTitle>Historia</SectionTitle>
          <Historia viviendaId={v.id} onOpenTrabajo={setTrabajo} onOpenAnomalia={setAnomalia} />
        </section>
        <div className="flex flex-col gap-6">
          {v.plano && (
            <section>
              <SectionTitle>Plano</SectionTitle>
              <Plano pins={fotos.map((f, i) => ({ id: f.id, x: f.pin!.x, y: f.pin!.y, label: String(i + 1), tone: f.etapa }))} onPin={setFoto} />
            </section>
          )}
          <FichaTecnica viviendaId={v.id} />
        </div>
      </div>

      <section>
        <SectionTitle>Mis datos de contacto</SectionTitle>
        <div className="flex gap-2">
          <input className={inputClass} value={tel} onChange={(e) => setTel(e.target.value)} aria-label="Mi teléfono" inputMode="tel" />
          <Button
            variant="outline"
            onClick={() => {
              actualizarTelefono(yo.id, tel.trim())
              toast('Teléfono actualizado', 'ok')
            }}
          >
            Guardar
          </Button>
        </div>
      </section>

      <TrabajoLectura id={trabajo} onClose={() => setTrabajo(null)} />
      <AnomaliaSheet id={anomalia} onClose={() => setAnomalia(null)} soloLectura />
      <FotoViewer fotoId={foto} onClose={() => setFoto(null)} soloLectura />
      <AvisarSheet viviendaId={v.id} deId={yo.id} open={avisar} onClose={() => setAvisar(false)} />
    </div>
  )
}

/** La página simple del propietario o la inmobiliaria: ver lo que se hizo en sus propiedades. */
export function Propietario() {
  const desktop = useIsDesktop()
  const [params, setParams] = useSearchParams()
  const como: Como = params.get('como') === 'inmobiliaria' ? 'inmobiliaria' : 'propietario'
  const s = useDemo((st) => st)
  const yo = persona(s, PERSONA[como])!
  const rol = como === 'propietario' ? 'propietario' : 'inmobiliaria'
  const propiedades = s.vinculos.filter((l) => l.personaId === yo.id && l.rol === rol && l.hasta === null).map((l) => vivienda(s, l.viviendaId)!)
  const actual = propiedades.find((v) => v.id === params.get('v'))

  return (
    <div className="flex h-dvh flex-col">
      {desktop && <DemoBar />}
      <ScreenRoot className="min-h-0 flex-1">
        <div className="h-full overflow-y-auto">
          <header className="grafito-dark text-white">
            <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 px-5 py-6">
              <Wordmark white compact />
              <div role="radiogroup" aria-label="Ver como" className="ml-auto flex rounded-xl bg-white/10 p-1 text-[13px] font-bold">
                {(['propietario', 'inmobiliaria'] as Como[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    role="radio"
                    aria-checked={como === c}
                    onClick={() => setParams({ como: c })}
                    className={cn('flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5', como === c ? 'bg-white text-grafito' : 'text-white/80')}
                  >
                    {c === 'propietario' ? <Home className="size-4" aria-hidden /> : <Building className="size-4" aria-hidden />}
                    {c === 'propietario' ? 'Propietaria' : 'Inmobiliaria'}
                  </button>
                ))}
              </div>
            </div>
          </header>
          <main className="mx-auto max-w-5xl px-5 py-8">
            {actual ? (
              <Detalle viviendaId={actual.id} como={como} onBack={() => setParams({ como })} />
            ) : (
              <>
                <p className="text-[13px] font-extrabold tracking-[0.14em] text-gas-deep uppercase">{como === 'propietario' ? 'Propietaria' : 'Inmobiliaria'}</p>
                <h1 className="mt-1 font-display text-[36px]">Hola, {como === 'propietario' ? yo.nombre.split(' ')[0] : yo.nombre}</h1>
                <p className="mt-2 max-w-2xl text-[15px] text-muted">
                  Acá tenés la constancia de los trabajos de gas en {propiedades.length === 1 ? 'tu propiedad' : `tus ${propiedades.length} propiedades`}: fotos, planos, el número de Ecogas y quién firmó. Lo carga tu gasista.
                </p>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {propiedades.map((v) => {
                    const trabajos = trabajosDe(s, v.id)
                    const inquilino = persona(s, conRol(vinculosActuales(s.vinculos, v.id), 'inquilino')[0]?.personaId)
                    const abierta = s.anomalias.some((a) => a.viviendaId === v.id && a.estado !== 'resuelta')
                    const enCurso = trabajos.some((t) => t.estado === 'en_curso')
                    const pedido = s.accesos.some((a) => a.viviendaId === v.id && a.estado === 'pendiente')
                    return (
                      <li key={v.id}>
                        <Link to={`/propietario?como=${como}&v=${v.id}`} className="flex h-full flex-col gap-2 rounded-3xl border border-line bg-surface p-4 press-card">
                          <span className="flex items-start justify-between gap-2">
                            <span className="text-[17px] font-bold">{direccionCompleta(v)}</span>
                            <ChevronRight className="size-5 text-muted" aria-hidden />
                          </span>
                          {inquilino && <span className="text-[13px] text-muted">Alquila: {inquilino.nombre}</span>}
                          <span className="text-[13px] text-muted">
                            {trabajos.length} trabajos · último {trabajos[0] ? fmtFecha(trabajos[0].fecha) : '—'}
                          </span>
                          <span className="mt-auto flex flex-wrap gap-1.5 pt-1">
                            {enCurso && <Badge tone="dark">Trabajo en curso</Badge>}
                            {abierta && <Badge tone="danger">Anomalía abierta</Badge>}
                            {pedido && <Badge tone="warn">Pedido de acceso</Badge>}
                            {!enCurso && !abierta && <Badge tone="ok">Al día</Badge>}
                          </span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
                <p className="mt-8 flex items-start gap-2 rounded-2xl bg-surface-2 p-4 text-[13px] leading-snug text-muted">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden /> Entrás por la invitación de tu gasista. Es una demo: no hay cuentas ni se guarda nada fuera de este navegador.
                </p>
              </>
            )}
          </main>
        </div>
      </ScreenRoot>
      {!desktop && <DemoBar floating />}
    </div>
  )
}
