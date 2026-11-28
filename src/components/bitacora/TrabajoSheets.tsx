import { useRef, useState, type ChangeEvent } from 'react'
import { Camera, Minus, Plus, Search } from 'lucide-react'
import { AMBIENTES, ETAPAS, LUGARES, MATERIALES, PAREDES_CARDINAL, PAREDES_PUERTA, PASOS, ubicacionFoto } from '@/data/catalogo'
import type { ArteId, Etapa, PasoId, Trabajo } from '@/data/types'
import { nowHHMM, today } from '@/lib/dates'
import { cn, normalize } from '@/lib/utils'
import { actualizarPaso, agregarFoto, agregarMaterial, registrarPrueba, toast } from '@/state/actions'
import { getState, useDemo } from '@/state/store'
import { vivienda } from '@/state/selectors'
import { Button } from '@/components/ui/button'
import { FotoArte } from '@/components/ui/FotoArte'
import { Sheet } from '@/components/ui/overlay'
import { Chips, Field, inputClass } from '@/components/ui/primitives'
import { TRAMOS, TRAMO_INFO, type Tramo } from '@/data/plano'

const ARTES_EJEMPLO: ArteId[] = ['canio-nuevo', 'pared-abierta', 'manometro', 'calefactor', 'llave', 'rejilla', 'medidor', 'conducto']

/** Achica la foto antes de guardarla: el localStorage de la demo tiene poco lugar. */
async function comprimir(file: File) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 720 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.6)
}

const guardadoMsg = (que: string) => (getState().offline ? `${que} en el celular. Se sube cuando vuelva la señal.` : `${que} y subido.`)

export function CamaraSheet({ trabajo, open, onClose }: { trabajo: Trabajo; open: boolean; onClose: () => void }) {
  const tienePlano = useDemo((s) => !!vivienda(s, trabajo.viviendaId)?.plano)
  const cantidad = useDemo((s) => s.fotos.filter((f) => f.trabajoId === trabajo.id).length)
  const fileRef = useRef<HTMLInputElement>(null)
  const [src, setSrc] = useState<string>()
  const [arte, setArte] = useState<ArteId>('canio-nuevo')
  const [etapa, setEtapa] = useState<string>(trabajo.estado === 'en_curso' ? ETAPAS.durante : ETAPAS.antes)
  const [ambiente, setAmbiente] = useState<string>(trabajo.ambiente ?? 'Cocina')
  const [lugar, setLugar] = useState<string>('Pared')
  const [modoPared, setModoPared] = useState<'puerta' | 'cardinal'>('puerta')
  const [pared, setPared] = useState<string>()
  const [tramo, setTramo] = useState<Tramo>()
  const [nota, setNota] = useState('')

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setSrc(await comprimir(file))
    } catch {
      toast('No se pudo leer la foto. Probá con una de ejemplo.')
    }
    e.target.value = ''
  }

  const etapaId = (Object.keys(ETAPAS) as Etapa[]).find((k) => ETAPAS[k] === etapa)!
  const ubicacion = ubicacionFoto({ ambiente, lugar, pared: lugar === 'Pared' ? pared : undefined, nota: nota.trim() || undefined })

  const guardar = () => {
    const centro = tramo ? TRAMO_INFO[tramo].centro : undefined
    agregarFoto({
      trabajoId: trabajo.id,
      etapa: etapaId,
      ambiente,
      lugar,
      pared: lugar === 'Pared' ? pared : undefined,
      nota: nota.trim() || undefined,
      src,
      arte: src ? undefined : arte,
      tramo,
      pin: centro ? { x: centro.x + ((cantidad % 3) - 1) * 3, y: centro.y + ((cantidad % 2) ? 4 : -4) } : undefined,
      publica: false,
      fecha: today(),
      hora: nowHHMM(),
    })
    toast(guardadoMsg('Foto guardada'), 'ok')
    setSrc(undefined)
    setNota('')
    onClose()
  }

  return (
    <Sheet open={open} onClose={onClose} title="Agregar foto">
      <div className="flex flex-col gap-4">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface-2">
          <FotoArte foto={{ src, arte, etapa: etapaId, ambiente }} etiqueta={!src} />
        </div>
        <input ref={fileRef} type="file" accept="image/*" capture="environment" className="sr-only" onChange={onFile} aria-label="Sacar foto con la cámara" tabIndex={-1} />
        <Button variant="primary" block onClick={() => fileRef.current?.click()}>
          <Camera className="size-5" aria-hidden /> {src ? 'Sacar otra' : 'Sacar foto con la cámara'}
        </Button>
        <div>
          <p className="mb-1.5 text-[13px] font-bold text-grafito-3">O usá una de ejemplo</p>
          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {ARTES_EJEMPLO.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => {
                  setSrc(undefined)
                  setArte(a)
                }}
                aria-label={`Foto de ejemplo: ${a}`}
                aria-pressed={!src && arte === a}
                className={cn('h-14 w-18 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2', !src && arte === a ? 'border-grafito' : 'border-transparent')}
              >
                <FotoArte foto={{ arte: a, etapa: 'despues', ambiente: '' }} decorativa />
              </button>
            ))}
          </div>
        </div>
        <Field label="Etapa">
          <Chips label="Etapa" options={Object.values(ETAPAS)} value={etapa} onChange={setEtapa} />
        </Field>
        <Field label="Ambiente">
          <Chips label="Ambiente" options={AMBIENTES} value={ambiente} onChange={setAmbiente} />
        </Field>
        <Field label="Dónde">
          <Chips label="Dónde" options={LUGARES} value={lugar} onChange={setLugar} />
        </Field>
        {lugar === 'Pared' && (
          <Field label="¿Qué pared?">
            <div className="mb-2 inline-flex rounded-xl bg-surface-2 p-1 text-[12.5px] font-bold">
              {(['puerta', 'cardinal'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setModoPared(m)
                    setPared(undefined)
                  }}
                  aria-pressed={modoPared === m}
                  className={cn('cursor-pointer rounded-lg px-3 py-1.5', modoPared === m ? 'bg-surface shadow-sm' : 'text-muted')}
                >
                  {m === 'puerta' ? 'Mirando desde la puerta' : 'Punto cardinal'}
                </button>
              ))}
            </div>
            <Chips label="Pared" options={modoPared === 'puerta' ? PAREDES_PUERTA : PAREDES_CARDINAL} value={pared} onChange={setPared} />
          </Field>
        )}
        {tienePlano && (
          <Field label="Tramo del plano" hint={tramo ? TRAMO_INFO[tramo].texto : 'Para el parcial por fotos: cada foto con su tramo, desde el medidor.'}>
            <Chips label="Tramo" options={TRAMOS} value={tramo} onChange={setTramo} />
          </Field>
        )}
        <Field label="Nota" hint="Opcional">
          <input className={inputClass} value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Ej: detrás de la cocina" />
        </Field>
        <p className="rounded-2xl bg-surface-2 px-3 py-2.5 text-[13px]">
          <b>Queda así:</b> {ubicacion}
        </p>
        <Button variant="gas" size="lg" block onClick={guardar}>
          Guardar foto
        </Button>
      </div>
    </Sheet>
  )
}

export function MaterialSheet({ trabajoId, open, onClose }: { trabajoId: string; open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('')
  const [cant, setCant] = useState<Record<string, number>>({})
  const list = MATERIALES.filter((m) => normalize(`${m.desc} ${m.sistema}`).includes(normalize(q)))
  const elegidos = Object.entries(cant).filter(([, n]) => n > 0)
  const guardar = () => {
    for (const [id, n] of elegidos) {
      const m = MATERIALES.find((x) => x.id === id)!
      agregarMaterial(trabajoId, { materialId: id, desc: m.desc, cant: n, unidad: m.unidad })
    }
    toast(guardadoMsg(elegidos.length === 1 ? 'Material guardado' : 'Materiales guardados'), 'ok')
    setCant({})
    onClose()
  }
  return (
    <Sheet open={open} onClose={onClose} title="Materiales y accesorios">
      <label className="mb-3 flex h-12 items-center gap-2.5 rounded-2xl border border-line bg-surface px-3.5 focus-within:border-grafito">
        <Search className="size-5 text-muted" aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} className="h-full flex-1 bg-transparent text-[16px] outline-none" placeholder="Sigas, codo, llave…" aria-label="Buscar material" />
      </label>
      <ul className="flex flex-col divide-y divide-line">
        {list.map((m) => {
          const n = cant[m.id] ?? 0
          return (
            <li key={m.id} className="flex items-center gap-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold">{m.desc}</p>
                <p className="text-[12px] text-muted">
                  {m.sistema} · por {m.unidad === 'm' ? 'metro' : 'unidad'}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button type="button" aria-label={`Menos ${m.desc}`} disabled={!n} onClick={() => setCant((c) => ({ ...c, [m.id]: n - 1 }))} className="grid size-9 cursor-pointer place-items-center rounded-full bg-surface-2 disabled:opacity-40">
                  <Minus className="size-4" />
                </button>
                <span className="w-7 text-center text-[15px] font-bold tabular">{n}</span>
                <button type="button" aria-label={`Más ${m.desc}`} onClick={() => setCant((c) => ({ ...c, [m.id]: n + 1 }))} className="grid size-9 cursor-pointer place-items-center rounded-full bg-gas text-grafito">
                  <Plus className="size-4" />
                </button>
              </div>
            </li>
          )
        })}
      </ul>
      <div className="sticky bottom-0 -mx-5 mt-2 border-t border-line bg-surface px-5 pt-3">
        <Button variant="gas" block disabled={!elegidos.length} onClick={guardar}>
          {elegidos.length ? `Agregar ${elegidos.length} ítem${elegidos.length > 1 ? 's' : ''}` : 'Elegí materiales'}
        </Button>
      </div>
    </Sheet>
  )
}

export function PruebaSheet({ trabajoId, open, onClose }: { trabajoId: string; open: boolean; onClose: () => void }) {
  const [presion, setPresion] = useState('0,2 kg/cm²')
  const [minutos, setMinutos] = useState('15')
  const [resultado, setResultado] = useState<string>('Sin caída')
  const guardar = () => {
    registrarPrueba(trabajoId, { presion, minutos: Number(minutos) || 0, resultado: resultado === 'Sin caída' ? 'ok' : 'falla', fecha: today() })
    toast(guardadoMsg('Prueba guardada'), 'ok')
    onClose()
  }
  return (
    <Sheet open={open} onClose={onClose} title="Prueba de hermeticidad">
      <div className="flex flex-col gap-4">
        <Field label="Presión" hint="En baja presión se suele probar con 0,2 kg/cm² durante 15 minutos (a confirmar con la norma).">
          <input className={inputClass} value={presion} onChange={(e) => setPresion(e.target.value)} />
        </Field>
        <Field label="Minutos">
          <input className={inputClass} inputMode="numeric" value={minutos} onChange={(e) => setMinutos(e.target.value.replace(/\D/g, ''))} />
        </Field>
        <Field label="Resultado">
          <Chips label="Resultado" options={['Sin caída', 'Con caída']} value={resultado} onChange={setResultado} />
        </Field>
        <p className="text-[12.5px] text-muted">Sumá una foto del manómetro con la etapa "Durante": queda la hora.</p>
        <Button variant="gas" block onClick={guardar}>
          Guardar prueba
        </Button>
      </div>
    </Sheet>
  )
}

export function PasoSheet({ trabajoId, paso, onClose }: { trabajoId: string; paso: PasoId | null; onClose: () => void }) {
  const [numero, setNumero] = useState('')
  const info = paso ? PASOS[paso] : undefined
  return (
    <Sheet open={!!paso} onClose={onClose} title={info ? info.label : 'Trámite'}>
      {info && paso && (
        <div className="flex flex-col gap-4">
          <p className="text-[14px] text-muted">
            {info.texto} Formulario {info.formulario}.
          </p>
          <Button
            variant="outline"
            block
            onClick={() => {
              actualizarPaso(trabajoId, paso, 'presentado')
              toast('Marcado como presentado', 'ok')
              onClose()
            }}
          >
            Se presentó en Ecogas
          </Button>
          <Field label="Número de trámite aprobado" hint="Es el dato que vale: cualquiera lo puede verificar.">
            <input className={inputClass} value={numero} onChange={(e) => setNumero(e.target.value)} placeholder={paso === 'final' ? 'CTT …' : 'N° …'} />
          </Field>
          <Button
            variant="gas"
            block
            disabled={!numero.trim()}
            onClick={() => {
              actualizarPaso(trabajoId, paso, 'aprobado', numero.trim())
              toast(`${info.corto} aprobado`, 'ok')
              setNumero('')
              onClose()
            }}
          >
            Aprobado: guardar número
          </Button>
          <button
            type="button"
            onClick={() => {
              actualizarPaso(trabajoId, paso, 'observado')
              toast('Marcado como observado')
              onClose()
            }}
            className="cursor-pointer text-[13px] font-semibold text-danger"
          >
            Me lo observaron
          </button>
        </div>
      )}
    </Sheet>
  )
}
