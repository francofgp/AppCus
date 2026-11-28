import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { AlertTriangle, Building2, ChevronDown, History } from 'lucide-react'
import { AMBIENTES, RESPALDOS, TIPOS_TRABAJO, TIPOS_VIVIENDA } from '@/data/catalogo'
import { ARTEFACTOS, YO } from '@/data/seed'
import type { PasoTramite, QuienHizo, Respaldo, TipoTrabajo } from '@/data/types'
import { today } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { crearPersona, crearTrabajo, toast } from '@/state/actions'
import { getState, useDemo } from '@/state/store'
import { direccionCompleta } from '@/state/selectors'
import { Screen, ScreenHeader } from '@/components/app/layout'
import { Button } from '@/components/ui/button'
import { Chips, Field, inputClass } from '@/components/ui/primitives'

const QUIEN = ['Yo', 'Otro gasista', 'No se sabe'] as const

export function NuevoTrabajo() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const viejo = params.get('viejo') === '1'
  const viviendas = useDemo((s) => s.viviendas)
  const matriculados = useDemo((s) => s.personas.filter((p) => p.matricula))
  const [viviendaId, setViviendaId] = useState(params.get('vivienda') ?? '')
  const [tipo, setTipo] = useState<TipoTrabajo>(viejo ? 'instalacion' : 'reparacion')
  const [fecha, setFecha] = useState(viejo ? '2010-01-01' : today())
  const [quien, setQuien] = useState<(typeof QUIEN)[number]>(viejo ? 'No se sabe' : 'Yo')
  const [otro, setOtro] = useState('')
  const [firmanteId, setFirmanteId] = useState(matriculados[0]?.id ?? '')
  const [firmanteOtro, setFirmanteOtro] = useState('')
  const [respaldo, setRespaldo] = useState<Respaldo>(viejo ? 'memoria' : 'documentos')
  const [numero, setNumero] = useState('')
  const [titulo, setTitulo] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [ambiente, setAmbiente] = useState<string>()

  const tramite = TIPOS_TRABAJO[tipo].tramite
  const enCurso = fecha >= today()
  const v = viviendas.find((x) => x.id === viviendaId)
  const m3h = ARTEFACTOS.filter((a) => a.viviendaId === viviendaId && a.estado !== 'retirado').reduce((sum, a) => sum + a.potencia, 0) / 9300
  // 3ª categoría: solo vivienda unifamiliar con consumo total de hasta 5 m³/h.
  const fueraDe3ra = tramite && firmanteId === YO && v && (v.tipo !== 'casa' || m3h > 5)
  // "Con número de Ecogas" solo con número: en un trabajo en curso todavía no hay trámite aprobado.
  const opcionesRespaldo = (Object.keys(RESPALDOS) as Respaldo[]).filter((k) => k !== 'ecogas' || !enCurso)
  const respaldoEfectivo: Respaldo = enCurso && respaldo === 'ecogas' ? 'documentos' : respaldo
  const faltaNumero = respaldoEfectivo === 'ecogas' && !numero.trim()
  const faltaFirmante = tramite && firmanteId === 'otro' && !firmanteOtro.trim()

  const guardar = () => {
    const hizo: QuienHizo = quien === 'Yo' ? { quien: 'yo' } : quien === 'Otro gasista' ? { quien: 'otro', nombre: otro.trim() || undefined } : { quien: 'desconocido' }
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
        : [{ id: 'final', estado: respaldoEfectivo === 'ecogas' ? 'aprobado' : 'pendiente', numero: respaldoEfectivo === 'ecogas' ? numero.trim() : undefined, fecha }]
      : undefined
    const id = crearTrabajo({
      viviendaId,
      tipo,
      titulo: titulo.trim() || TIPOS_TRABAJO[tipo].label,
      descripcion: descripcion.trim() || (enCurso ? 'Trabajo en curso.' : 'Cargado después.'),
      fecha,
      estado: enCurso ? 'en_curso' : 'terminado',
      hizo,
      firmanteId: firmante,
      respaldo: respaldoEfectivo,
      ambiente,
      tramite: pasos,
    })
    toast(getState().offline ? 'Guardado en el celular. Se sube cuando vuelva la señal.' : 'Trabajo guardado', 'ok')
    navigate(`/app/trabajo/${id}`, { replace: true })
  }

  return (
    <Screen>
      <ScreenHeader back title={viejo ? 'Cargar un trabajo viejo' : 'Nuevo trabajo'} />
      <div className="flex flex-col gap-5 px-4">
        {viejo && (
          <p className="flex gap-2.5 rounded-2xl bg-gas-soft p-3 text-[13.5px] leading-snug">
            <History className="mt-0.5 size-5 shrink-0" aria-hidden />
            <span>Cargá lo que sepas de antes, aunque no lo hayas hecho vos. La etiqueta de respaldo dice qué tan seguro es el dato.</span>
          </p>
        )}

        <Field label="Vivienda o local">
          <div className="relative">
            <Building2 className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted" aria-hidden />
            <select value={viviendaId} onChange={(e) => (e.target.value === 'nueva' ? navigate('/app/vivienda/nueva') : setViviendaId(e.target.value))} className={cn(inputClass, 'appearance-none pr-10 pl-11')}>
              <option value="">Elegí una vivienda</option>
              {viviendas.map((x) => (
                <option key={x.id} value={x.id}>
                  {direccionCompleta(x)}
                </option>
              ))}
              <option value="nueva">+ Cargar una vivienda nueva</option>
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-5 -translate-y-1/2 text-muted" aria-hidden />
          </div>
        </Field>

        <Field label="Qué se hizo">
          <Chips label="Tipo de trabajo" options={Object.values(TIPOS_TRABAJO).map((x) => x.label)} value={TIPOS_TRABAJO[tipo].label} onChange={(l) => setTipo((Object.keys(TIPOS_TRABAJO) as TipoTrabajo[]).find((k) => TIPOS_TRABAJO[k].label === l)!)} />
        </Field>

        <Field label="Cuándo" hint={enCurso ? 'Hoy: queda como trabajo en curso.' : 'Fecha pasada: queda como terminado. Si no sabés el día, poné el 1° de enero del año.'}>
          <input type="date" className={inputClass} value={fecha} max={today()} onChange={(e) => setFecha(e.target.value)} />
        </Field>

        <Field label="¿Quién lo hizo?">
          <Chips label="Quién lo hizo" options={QUIEN} value={quien} onChange={setQuien} />
        </Field>
        {quien === 'Otro gasista' && <input className={inputClass} value={otro} onChange={(e) => setOtro(e.target.value)} placeholder="Nombre, si lo sabés" aria-label="Nombre del otro gasista" />}

        {tramite && (
          <Field label="Matriculado que firma" hint="Instalaciones, ampliaciones y rehabilitaciones pasan por Ecogas con la firma de un matriculado.">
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

        <Field label="Respaldo" hint={enCurso ? `${RESPALDOS[respaldoEfectivo].texto} El número de Ecogas se carga cuando aprueben el trámite.` : RESPALDOS[respaldoEfectivo].texto}>
          <Chips
            label="Respaldo"
            options={opcionesRespaldo.map((k) => RESPALDOS[k].label)}
            value={RESPALDOS[respaldoEfectivo].label}
            onChange={(l) => setRespaldo((Object.keys(RESPALDOS) as Respaldo[]).find((k) => RESPALDOS[k].label === l)!)}
          />
        </Field>
        {respaldoEfectivo === 'ecogas' && <input className={inputClass} value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="Número de CTT o PIG (obligatorio)" aria-label="Número de Ecogas" />}

        <Field label="Título" hint="Opcional">
          <input className={inputClass} value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder={TIPOS_TRABAJO[tipo].label} />
        </Field>
        <Field label="Ambiente" hint="Opcional">
          <Chips label="Ambiente" options={AMBIENTES} value={ambiente} onChange={setAmbiente} />
        </Field>
        <Field label="Qué se hizo, en detalle" hint="Opcional">
          <textarea className={cn(inputClass, 'h-24 py-3')} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} placeholder="Materiales, qué encontraste, qué quedó pendiente…" />
        </Field>

        <Button variant="gas" size="lg" block disabled={!v || faltaNumero || faltaFirmante} onClick={guardar}>
          {!v ? 'Elegí la vivienda' : faltaNumero ? 'Falta el número de Ecogas' : faltaFirmante ? 'Falta el nombre del matriculado' : 'Guardar trabajo'}
        </Button>
        <p className="-mt-2 text-center text-[12.5px] text-muted">Las fotos y los materiales se agregan en el paso siguiente.</p>
      </div>
    </Screen>
  )
}
