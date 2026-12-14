import { useRef, useState, type ChangeEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { AlertTriangle, ChevronDown, FileText, History, ImagePlus, Paperclip, Plus, Receipt, X } from 'lucide-react'
import { ESTADOS_PRESUPUESTO, TIPOS_VIVIENDA } from '@/data/catalogo'
import { ARTEFACTOS, YO } from '@/data/seed'
import type { PasoTramite, QuienHizo, TipoId } from '@/data/types'
import { comprimirFoto } from '@/lib/fotos'
import { extension, fmtPeso, guardarBlob } from '@/lib/archivos'
import { nowHHMM, today } from '@/lib/dates'
import { cn, formatARS, uid } from '@/lib/utils'
import { agregarArchivo, agregarFoto, crearPersona, crearPresupuesto, crearTrabajo, toast } from '@/state/actions'
import { getState, useDemo } from '@/state/store'
import { infoTipo, presupuestosVigentes, respaldoPor, totalesPresupuesto } from '@/state/selectors'
import { Screen, ScreenHeader } from '@/components/app/layout'
import { AmbientesPicker, Bloque, TipoChips, ViviendaPicker } from '@/components/bitacora/Selectores'
import { RespaldoBadge } from '@/components/bitacora/common'
import { Button } from '@/components/ui/button'
import { Badge, Chips, Field, inputClass } from '@/components/ui/primitives'

const QUIEN = ['Yo', 'Otro', 'No se sabe'] as const

export function NuevoTrabajo() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const viejo = params.get('viejo') === '1'
  const desdePresupuesto = useDemo((s) => s.presupuestos.find((p) => p.id === params.get('presupuesto')))
  const matriculados = useDemo((s) => s.personas.filter((p) => p.matricula))
  const [viviendaId, setViviendaId] = useState(params.get('vivienda') ?? desdePresupuesto?.viviendaId ?? '')
  const v = useDemo((s) => s.viviendas.find((x) => x.id === viviendaId))
  const presupuestos = useDemo((s) => presupuestosVigentes(s).filter((p) => p.viviendaId === viviendaId))
  const [fecha, setFecha] = useState(viejo ? '2010-01-01' : today())
  const [tipo, setTipo] = useState<TipoId>((params.get('tipo') as TipoId) ?? desdePresupuesto?.tipo ?? (viejo ? 'instalacion' : 'reparacion'))
  const [quien, setQuien] = useState<(typeof QUIEN)[number]>(viejo ? 'No se sabe' : 'Yo')
  const [otro, setOtro] = useState('')
  const [firmanteId, setFirmanteId] = useState(matriculados[0]?.id ?? '')
  const [firmanteOtro, setFirmanteOtro] = useState('')
  const [fotos, setFotos] = useState<string[]>([])
  const [archivos, setArchivos] = useState<File[]>([])
  const [descripcion, setDescripcion] = useState('')
  const [numero, setNumero] = useState('')
  const [ambientes, setAmbientes] = useState<string[]>([])
  const [vinculados, setVinculados] = useState<string[]>(desdePresupuesto ? [desdePresupuesto.id] : [])
  const [titulo, setTitulo] = useState(desdePresupuesto?.titulo ?? '')
  const fotoRef = useRef<HTMLInputElement>(null)
  const archivoRef = useRef<HTMLInputElement>(null)

  const info = infoTipo(tipo)
  const tramite = info.tramite
  const enCurso = fecha >= today()
  const m3h = ARTEFACTOS.filter((a) => a.viviendaId === viviendaId && a.estado !== 'retirado').reduce((sum, a) => sum + a.potencia, 0) / 9300
  // 3ª categoría: solo vivienda unifamiliar con consumo total de hasta 5 m³/h.
  const fueraDe3ra = tramite && firmanteId === YO && v && (v.tipo !== 'casa' || m3h > 5)
  // El número de Ecogas solo existe si el trámite ya se aprobó: un trabajo pasado que pasó por Ecogas.
  const pideNumero = tramite && !enCurso
  const respaldo = respaldoPor({ numero: pideNumero ? numero : undefined, adjuntos: fotos.length + archivos.length })
  const faltaFirmante = tramite && firmanteId === 'otro' && !firmanteOtro.trim()

  const onFotos = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])]
    e.target.value = ''
    const nuevas = await Promise.all(files.map((f) => comprimirFoto(f).catch(() => null)))
    const ok = nuevas.filter((x): x is string => !!x)
    if (ok.length < files.length) toast('Alguna foto no se pudo leer')
    setFotos((f) => [...f, ...ok])
  }

  const guardar = async () => {
    const hizo: QuienHizo = quien === 'Yo' ? { quien: 'yo' } : quien === 'Otro' ? { quien: 'otro', nombre: otro.trim() || undefined } : { quien: 'desconocido' }
    let firmante: string | undefined
    if (tramite && firmanteId === 'otro') firmante = crearPersona(firmanteOtro.trim())
    else if (tramite) firmante = firmanteId
    const pasos: PasoTramite[] | undefined = tramite
      ? enCurso
        ? [
            { id: 'pig', estado: 'pendiente' },
            { id: 'parcial', estado: 'pendiente' },
            { id: 'final', estado: 'pendiente' },
          ]
        : [{ id: 'final', estado: numero.trim() ? 'aprobado' : 'pendiente', numero: numero.trim() || undefined, fecha }]
      : undefined
    const id = crearTrabajo({
      viviendaId,
      tipo,
      titulo: titulo.trim() || info.label,
      descripcion: descripcion.trim() || (enCurso ? 'Trabajo en curso.' : 'Cargado después.'),
      fecha,
      estado: enCurso ? 'en_curso' : 'terminado',
      hizo,
      firmanteId: firmante,
      respaldo,
      ambientes,
      tramite: pasos,
      presupuestoIds: vinculados,
    })
    for (const src of fotos) {
      agregarFoto({ trabajoId: id, etapa: enCurso ? 'antes' : 'despues', ambiente: ambientes[0] ?? 'General', lugar: 'Pared', src, publica: false, fecha: today(), hora: nowHHMM() })
    }
    for (const f of archivos) {
      const archivoId = uid('ar')
      await guardarBlob(archivoId, f).catch(() => toast(`No se pudo guardar ${f.name} en este navegador`))
      agregarArchivo({ id: archivoId, trabajoId: id, nombre: f.name, mime: f.type, peso: f.size, fecha: today() })
    }
    toast(getState().offline ? 'Guardado en el celular. Se sube cuando vuelva la señal.' : 'Trabajo guardado', 'ok')
    navigate(`/app/trabajo/${id}`, { replace: true })
  }

  const nuevoPresupuesto = () => {
    const id = crearPresupuesto({ viviendaId, clienteId: undefined, titulo: titulo.trim() || info.label, tipo, sistema: 'Sigas' })
    setVinculados((x) => [...x, id])
    toast('Presupuesto en borrador: lo completás desde Presupuestos', 'ok')
  }

  const volver = `/app/nuevo?${new URLSearchParams([...params].filter(([k]) => k !== 'vivienda')).toString()}`

  return (
    <Screen alta>
      <ScreenHeader back title={viejo ? 'Cargar un trabajo viejo' : 'Nuevo trabajo'} />
      <div className="flex flex-col gap-5 px-4">
        {viejo && (
          <p className="flex gap-2.5 rounded-2xl bg-gas-soft p-3 text-[13.5px] leading-snug">
            <History className="mt-0.5 size-5 shrink-0" aria-hidden />
            <span>Cargá lo que sepas de antes, aunque no lo hayas hecho vos. La etiqueta de respaldo dice qué tan seguro es el dato.</span>
          </p>
        )}

        <Bloque label="Vivienda o local">
          <ViviendaPicker value={viviendaId} onChange={setViviendaId} volver={volver} />
        </Bloque>

        <Field label="Cuándo" hint={enCurso ? 'Hoy: queda como trabajo en curso.' : 'Fecha pasada: queda como terminado. Si no sabés el día, poné el 1° de enero del año.'}>
          <input type="date" className={inputClass} value={fecha} max={today()} onChange={(e) => setFecha(e.target.value)} />
        </Field>

        <Bloque label="Qué se hizo">
          <TipoChips value={tipo} onChange={setTipo} />
        </Bloque>

        <Bloque label="¿Quién lo hizo?">
          <Chips label="Quién lo hizo" options={QUIEN} value={quien} onChange={setQuien} />
          {quien === 'Otro' && <input className={cn(inputClass, 'mt-2')} value={otro} onChange={(e) => setOtro(e.target.value)} placeholder="Nombre, si lo sabés" aria-label="Nombre de quien lo hizo" />}
        </Bloque>

        {tramite && (
          <Field label="Matriculado que firma" hint="Lo que pasa por Ecogas lleva la firma de un matriculado.">
            <div className="relative">
              <select value={firmanteId} onChange={(e) => setFirmanteId(e.target.value)} className={cn(inputClass, 'appearance-none pr-10')}>
                {matriculados.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} · Mat. {p.matricula!.numero} ({p.matricula!.categoria}ª)
                  </option>
                ))}
                <option value="otro">Otro matriculado</option>
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-5 -translate-y-1/2 text-muted" aria-hidden />
            </div>
          </Field>
        )}
        {tramite && firmanteId === 'otro' && (
          <input className={inputClass} value={firmanteOtro} onChange={(e) => setFirmanteOtro(e.target.value)} placeholder="Nombre del matriculado que firmó" aria-label="Nombre del matriculado que firmó" />
        )}
        {fueraDe3ra && (
          <p role="alert" className="flex gap-2 rounded-2xl bg-warn-soft p-3 text-[13px] leading-snug text-warn">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              Con 3ª categoría solo podés firmar viviendas unifamiliares de hasta 5 m³/h.{' '}
              {v.tipo !== 'casa' ? `Esto es un ${TIPOS_VIVIENDA[v.tipo].toLowerCase()}.` : `Esta casa suma ≈ ${m3h.toFixed(1).replace('.', ',')} m³/h.`} Que firme un matriculado de 2ª o 1ª.
            </span>
          </p>
        )}

        <Bloque label="Respaldo">
          <div className="flex flex-col gap-2">
            <input ref={fotoRef} type="file" accept="image/*" multiple className="sr-only" onChange={onFotos} tabIndex={-1} aria-label="Fotos" />
            <button type="button" onClick={() => fotoRef.current?.click()} className="flex h-14 cursor-pointer items-center gap-3 rounded-2xl border border-line bg-surface px-4 text-left hover:border-grafito-3">
              <ImagePlus className="size-5 shrink-0" aria-hidden />
              <span className="flex-1">
                <span className="block text-[15px] font-bold">Fotos</span>
                <span className="block text-[12px] text-muted">Sacá con la cámara o elegí. No se guardan en tu galería.</span>
              </span>
              {fotos.length > 0 && <Badge tone="dark">{fotos.length}</Badge>}
            </button>
            {fotos.length > 0 && (
              <ul className="grid grid-cols-4 gap-1.5">
                {fotos.map((src, i) => (
                  <li key={src.slice(-24) + i} className="relative aspect-square overflow-hidden rounded-xl bg-surface-2">
                    <img src={src} alt={`Foto ${i + 1}`} className="size-full object-cover" />
                    <button type="button" onClick={() => setFotos((f) => f.filter((_, j) => j !== i))} aria-label={`Sacar la foto ${i + 1}`} className="absolute top-1 right-1 grid size-6 cursor-pointer place-items-center rounded-full bg-grafito/80 text-white">
                      <X className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <input
              ref={archivoRef}
              type="file"
              multiple
              className="sr-only"
              tabIndex={-1}
              aria-label="Archivos"
              onChange={(e) => {
                const files = [...(e.target.files ?? [])]
                e.target.value = ''
                setArchivos((a) => [...a, ...files])
              }}
            />
            <button type="button" onClick={() => archivoRef.current?.click()} className="flex h-14 cursor-pointer items-center gap-3 rounded-2xl border border-line bg-surface px-4 text-left hover:border-grafito-3">
              <Paperclip className="size-5 shrink-0" aria-hidden />
              <span className="flex-1">
                <span className="block text-[15px] font-bold">Archivos</span>
                <span className="block text-[12px] text-muted">Planos, PDF, DWG, facturas: cualquier archivo.</span>
              </span>
              {archivos.length > 0 && <Badge tone="dark">{archivos.length}</Badge>}
            </button>
            {archivos.length > 0 && (
              <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-surface">
                {archivos.map((f, i) => (
                  <li key={f.name + i} className="flex items-center gap-3 px-3 py-2">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-2 text-[10px] font-extrabold">{extension(f.name)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-semibold">{f.name}</span>
                      <span className="text-[12px] text-muted">{fmtPeso(f.size)}</span>
                    </span>
                    <button type="button" onClick={() => setArchivos((a) => a.filter((_, j) => j !== i))} aria-label={`Sacar ${f.name}`} className="grid size-8 cursor-pointer place-items-center rounded-full text-muted hover:bg-surface-2">
                      <X className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {pideNumero && (
              <input className={inputClass} value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="N° de Ecogas, si lo tenés (CTT o PIG)" aria-label="Número de Ecogas (CTT o PIG)" />
            )}

            <label className="block">
              <span className="sr-only">Descripción</span>
              <textarea className={cn(inputClass, 'h-28 py-3')} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} placeholder="Descripción: qué se hizo, qué encontraste, qué quedó pendiente…" />
            </label>
            <p className="flex items-center gap-2 px-1 text-[12.5px] text-muted">
              Queda como <RespaldoBadge respaldo={respaldo} /> {respaldo === 'memoria' ? '(sin fotos ni archivos)' : ''}
            </p>
          </div>
        </Bloque>

        <Bloque label="Ambiente" hint={v ? 'Los que agregues quedan guardados en esta vivienda.' : 'Elegí la vivienda para ver sus ambientes.'}>
          <AmbientesPicker viviendaId={viviendaId || undefined} value={ambientes} onChange={setAmbientes} />
        </Bloque>

        <Bloque label="Presupuestos" hint="Los que le presentaste por este trabajo.">
          <div className="flex flex-col gap-2">
            {presupuestos.map((p) => {
              const on = vinculados.includes(p.id)
              return (
                <button
                  key={p.id}
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => setVinculados((x) => (on ? x.filter((y) => y !== p.id) : [...x, p.id]))}
                  className={cn('flex cursor-pointer items-center gap-3 rounded-2xl border p-3 text-left', on ? 'border-grafito bg-surface' : 'border-line bg-surface')}
                >
                  <span className={cn('grid size-6 shrink-0 place-items-center rounded-md border-2', on ? 'border-grafito bg-grafito text-gas' : 'border-line')}>{on && '✓'}</span>
                  <Receipt className="size-5 shrink-0 text-muted" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-bold">
                      N° {p.numero} · {p.titulo}
                    </span>
                    <span className="text-[12.5px] text-muted">
                      {ESTADOS_PRESUPUESTO[p.estado]} · {formatARS(totalesPresupuesto(p).total)}
                    </span>
                  </span>
                </button>
              )
            })}
            {!presupuestos.length && <p className="rounded-2xl border border-dashed border-line px-3 py-3 text-[13.5px] text-muted">{v ? 'Esta vivienda no tiene presupuestos.' : 'Elegí la vivienda para ver sus presupuestos.'}</p>}
            <button type="button" disabled={!v} onClick={nuevoPresupuesto} className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-dashed border-line text-[14px] font-bold hover:border-grafito-3 disabled:cursor-default disabled:opacity-45">
              <Plus className="size-4" aria-hidden /> Nuevo presupuesto
            </button>
          </div>
        </Bloque>

        <Field label="Título" hint="Opcional">
          <input className={inputClass} value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder={info.label} />
        </Field>

        <Button variant="gas" size="lg" block disabled={!v || faltaFirmante} onClick={() => void guardar()}>
          {!v ? 'Elegí la vivienda' : faltaFirmante ? 'Falta el nombre del matriculado' : 'Guardar trabajo'}
        </Button>
        <p className="-mt-2 flex items-center justify-center gap-1.5 text-center text-[12.5px] text-muted">
          <FileText className="size-3.5" aria-hidden /> Materiales, prueba y fotos por tramo se agregan en el trabajo.
        </p>
      </div>
    </Screen>
  )
}
