import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { ClipboardPaste, MapPinned } from 'lucide-react'
import { TIPOS_VIVIENDA } from '@/data/catalogo'
import type { TipoVivienda, Vivienda } from '@/data/types'
import { today } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { cambiarVinculo, crearVivienda, pasarAVivienda, toast } from '@/state/actions'
import { getState, useDemo } from '@/state/store'
import { Screen, ScreenHeader } from '@/components/app/layout'
import { Button } from '@/components/ui/button'
import { Chips, DemoTag, Field, inputClass } from '@/components/ui/primitives'

const LINK_EJEMPLO = 'https://www.google.com/maps/place/Villa+María,+Córdoba/@-32.4155,-63.2410,18z'

/** Saca las coordenadas de un link de Google Maps (`@lat,lng` o `q=lat,lng`). Los links cortos necesitan un servidor. */
function coordenadas(link: string) {
  const m = link.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) ?? link.match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/)
  return m ? { lat: Number(m[1]), lng: Number(m[2]) } : undefined
}

/**
 * `volver`: el formulario de donde vino (nuevo trabajo o presupuesto), que recibe `vivienda=<id>`.
 * `presupuesto`: un presupuesto para una persona sin agendar que aceptó; pasa a esta vivienda.
 */
export function NuevaVivienda() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const volver = params.get('volver')
  const suelto = useDemo((s) => s.presupuestos.find((p) => p.id === params.get('presupuesto'))?.clienteSuelto)
  const [link, setLink] = useState('')
  const [entendido, setEntendido] = useState(false)
  const [direccion, setDireccion] = useState(suelto?.direccion?.replace(/\s*\(ejemplo\)$/, '') ?? '')
  const [unidad, setUnidad] = useState('')
  const [localidad, setLocalidad] = useState<Vivienda['localidad']>('Villa María')
  const [barrio, setBarrio] = useState('')
  const [tipo, setTipo] = useState<TipoVivienda>('casa')
  const [gps, setGps] = useState({ lat: -32.4155, lng: -63.241 })
  const [nomenclatura, setNomenclatura] = useState('')
  const [dueno, setDueno] = useState('')

  const interpretar = (l: string) => {
    setLink(l)
    if (!l.trim()) return
    setGps(coordenadas(l) ?? { lat: -32.4155, lng: -63.241 })
    // Simulado: la app de verdad le pide la dirección a un servicio de mapas.
    setDireccion('Corrientes 980')
    setBarrio('Centro')
    setLocalidad('Villa María')
    setEntendido(true)
  }

  const guardar = () => {
    const id = crearVivienda({ direccion: direccion.trim(), unidad: unidad.trim() || undefined, localidad, barrio: barrio.trim() || 'Sin barrio', tipo, gps, nomenclatura: nomenclatura.trim() || undefined })
    const presupuestoId = params.get('presupuesto')
    if (presupuestoId && suelto) pasarAVivienda(presupuestoId, id)
    else if (dueno.trim()) cambiarVinculo(id, 'propietario', dueno.trim(), today())
    toast(getState().offline ? 'Vivienda guardada en el celular' : 'Vivienda guardada', 'ok')
    if (presupuestoId) navigate(`/app/presupuesto/${presupuestoId}`, { replace: true })
    else if (volver) navigate(`${volver}${volver.includes('?') ? '&' : '?'}vivienda=${id}`, { replace: true })
    else navigate(`/app/vivienda/${id}`, { replace: true })
  }

  return (
    <Screen alta>
      <ScreenHeader back title="Nueva vivienda o local" />
      <div className="flex flex-col gap-5 px-4">
        <div className="rounded-3xl border border-line bg-surface p-4">
          <p className="flex items-center gap-2 text-[15px] font-bold">
            <MapPinned className="size-5" aria-hidden /> ¿Te pasaron la ubicación por Maps?
          </p>
          <p className="mt-1 text-[13px] text-muted">Pegá el link y la app completa la dirección. Después la podés corregir.</p>
          <input className={cn(inputClass, 'mt-3')} value={link} onChange={(e) => interpretar(e.target.value)} placeholder="https://maps.app.goo.gl/…" aria-label="Link de Google Maps" />
          <button type="button" onClick={() => interpretar(LINK_EJEMPLO)} className="mt-2 flex cursor-pointer items-center gap-1.5 text-[13px] font-bold text-grafito underline-offset-2 hover:underline">
            <ClipboardPaste className="size-4" aria-hidden /> Pegar un link de ejemplo
          </button>
          {entendido && (
            <p className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl bg-ok-soft px-3 py-2 text-[13px] text-ok">
              <b>Dirección encontrada.</b> Revisala abajo. <DemoTag>SIMULADO</DemoTag>
            </p>
          )}
        </div>

        <Field label="Dirección">
          <input className={inputClass} value={direccion} onChange={(e) => setDireccion(e.target.value)} placeholder="Calle y número" />
        </Field>
        <Field label="Piso y departamento" hint="Solo si es un edificio">
          <input className={inputClass} value={unidad} onChange={(e) => setUnidad(e.target.value)} placeholder="Ej: 3° B" />
        </Field>
        <Field label="Localidad">
          <Chips label="Localidad" options={['Villa María', 'Villa Nueva'] as const} value={localidad} onChange={setLocalidad} />
        </Field>
        <Field label="Barrio">
          <input className={inputClass} value={barrio} onChange={(e) => setBarrio(e.target.value)} placeholder="Ej: Centro" />
        </Field>
        <Field label="Tipo">
          <Chips label="Tipo" options={Object.values(TIPOS_VIVIENDA)} value={TIPOS_VIVIENDA[tipo]} onChange={(l) => setTipo((Object.keys(TIPOS_VIVIENDA) as TipoVivienda[]).find((k) => TIPOS_VIVIENDA[k] === l)!)} />
        </Field>
        {suelto ? (
          <p className="rounded-2xl bg-ok-soft px-3 py-2.5 text-[13.5px] text-ok">
            <b>{suelto.nombre}</b> queda como propietaria desde hoy, y el presupuesto pasa a esta vivienda.
          </p>
        ) : (
          <Field label="Dueño hoy" hint="Opcional. Queda con la fecha de hoy; si cambia, se registra el cambio y el anterior queda en la historia.">
            <input className={inputClass} value={dueno} onChange={(e) => setDueno(e.target.value)} placeholder="Nombre y apellido" />
          </Field>
        )}
        <Field label="Nomenclatura catastral" hint="Opcional. Figura en la escritura y en la boleta del impuesto inmobiliario.">
          <input className={inputClass} value={nomenclatura} onChange={(e) => setNomenclatura(e.target.value)} placeholder="DD-PP-LL-CC-SS-MMM-PPP" />
        </Field>
        <Button variant="gas" size="lg" block disabled={!direccion.trim()} onClick={guardar}>
          Guardar vivienda
        </Button>
      </div>
    </Screen>
  )
}
