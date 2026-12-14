import { useRef, useState } from 'react'
import { BadgeCheck, Camera, Check, IdCard, Plus, ShieldCheck, Trash2 } from 'lucide-react'
import { TIPOS_CREDENCIAL } from '@/data/catalogo'
import type { Credencial, TipoCredencial, Trabajo } from '@/data/types'
import { comprimirFoto } from '@/lib/fotos'
import { fmtFecha, today } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { adjuntarCredenciales, borrarCredencial, guardarCredencial, toast } from '@/state/actions'
import { useDemo } from '@/state/store'
import { credencialesDe, credencialSugerida } from '@/state/selectors'
import { Button } from '@/components/ui/button'
import { Sheet } from '@/components/ui/overlay'
import { Badge, Chips, Field, inputClass } from '@/components/ui/primitives'

const TIPOS = Object.keys(TIPOS_CREDENCIAL) as TipoCredencial[]

/** La credencial como la tarjeta física (tamaño tarjeta de crédito): con foto si la sacaste, si no, la ficha. */
export function CredencialCard({ c, lado = 'frente', className }: { c: Credencial; lado?: 'frente' | 'dorso'; className?: string }) {
  const foto = lado === 'frente' ? c.frente : c.dorso
  const vencida = c.vence && c.vence < today()
  return (
    <div className={cn('relative aspect-[1.586] w-full overflow-hidden rounded-2xl bg-grafito text-white shadow-[0_12px_28px_-16px_rgb(31_29_26/0.8)]', className)}>
      {foto ? (
        <img src={foto} alt={`${c.nombre}, ${lado}`} className="size-full object-cover" />
      ) : (
        <div className="flex size-full flex-col justify-between p-4">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[10px] font-extrabold tracking-[0.14em] text-gas uppercase">{TIPOS_CREDENCIAL[c.tipo].label}</span>
            {c.tipo === 'matricula' ? <ShieldCheck className="size-5 text-gas" aria-hidden /> : <IdCard className="size-5 text-white/60" aria-hidden />}
          </div>
          <div>
            <p className="font-display text-[19px] leading-tight">{c.nombre}</p>
            {c.emisor && <p className="mt-0.5 text-[11.5px] text-white/70">{c.emisor}</p>}
            <div className="mt-2 flex items-end justify-between gap-2 text-[11px] text-white/80">
              <span className="tabular">{c.numero}</span>
              {c.vence && <span className={cn(vencida && 'font-bold text-gas')}>{vencida ? 'Vencida ' : 'Vence '}{fmtFecha(c.vence)}</span>}
            </div>
          </div>
        </div>
      )}
      {!foto && <span className="absolute right-3 bottom-[42%] rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white/60">SIN FOTO</span>}
    </div>
  )
}

function FotoLado({ label, value, onChange }: { label: string; value?: string; onChange: (src?: string) => void }) {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <div>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        tabIndex={-1}
        aria-label={`Foto del ${label}`}
        onChange={async (e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (f) onChange(await comprimirFoto(f).catch(() => undefined))
        }}
      />
      <button type="button" onClick={() => ref.current?.click()} className="relative grid aspect-[1.586] w-full cursor-pointer place-items-center overflow-hidden rounded-xl border border-dashed border-line bg-surface-2 text-[12.5px] font-bold text-grafito-3">
        {value ? (
          <img src={value} alt={label} className="size-full object-cover" />
        ) : (
          <span className="flex flex-col items-center gap-1">
            <Camera className="size-5" aria-hidden /> {label}
          </span>
        )}
      </button>
    </div>
  )
}

export function CredencialSheet({ credencial, open, onClose }: { credencial?: Credencial; open: boolean; onClose: () => void }) {
  const [c, setC] = useState<Omit<Credencial, 'id'> & { id?: string }>(credencial ?? { tipo: 'termofusion', nombre: '' })
  const set = (patch: Partial<Credencial>) => setC((x) => ({ ...x, ...patch }))
  const derivada = credencial?.id === 'cr-matricula'
  return (
    <Sheet open={open} onClose={onClose} title={credencial ? 'Credencial' : 'Agregar credencial'}>
      <div className="flex flex-col gap-4">
        {!derivada && (
          <Field label="Qué es" hint={TIPOS_CREDENCIAL[c.tipo].texto}>
            <Chips label="Tipo de credencial" options={TIPOS.map((t) => TIPOS_CREDENCIAL[t].label)} value={TIPOS_CREDENCIAL[c.tipo].label} onChange={(l) => set({ tipo: TIPOS.find((t) => TIPOS_CREDENCIAL[t].label === l)! })} />
          </Field>
        )}
        {c.tipo === 'termofusion' && !derivada && (
          <Field label="Marca">
            <Chips label="Marca del curso" options={['Sigas', 'Fusiogas'] as const} value={c.sistema} onChange={(sistema) => set({ sistema, nombre: c.nombre || `Termofusión ${sistema}`, emisor: c.emisor || (sistema === 'Sigas' ? 'Grupo Dema' : 'Industrias Saladillo') })} />
          </Field>
        )}
        {derivada ? (
          <CredencialCard c={c as Credencial} />
        ) : (
          <>
            <Field label="Nombre">
              <input className={inputClass} value={c.nombre} onChange={(e) => set({ nombre: e.target.value })} placeholder="Ej: Termofusión Sigas, Técnico en instalaciones" />
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Número">
                <input className={inputClass} value={c.numero ?? ''} onChange={(e) => set({ numero: e.target.value })} placeholder="Opcional" />
              </Field>
              <Field label="Vence">
                <input type="date" className={inputClass} value={c.vence ?? ''} onChange={(e) => set({ vence: e.target.value || undefined })} />
              </Field>
            </div>
            <Field label="Lo dio">
              <input className={inputClass} value={c.emisor ?? ''} onChange={(e) => set({ emisor: e.target.value })} placeholder="Institución o fabricante" />
            </Field>
          </>
        )}
        <div className="grid grid-cols-2 gap-2">
          <FotoLado label="Frente" value={c.frente} onChange={(frente) => set({ frente })} />
          <FotoLado label="Dorso" value={c.dorso} onChange={(dorso) => set({ dorso })} />
        </div>
        {c.tipo === 'dni' && <p className="rounded-2xl bg-warn-soft p-3 text-[12.5px] leading-snug text-warn">El DNI es un dato sensible. En la demo queda en este navegador; en la app real se decide si se guarda y cómo (issue #10).</p>}
        <Button
          variant="gas"
          block
          disabled={!c.nombre.trim()}
          onClick={() => {
            guardarCredencial({ ...c, nombre: c.nombre.trim() })
            toast('Credencial guardada', 'ok')
            onClose()
          }}
        >
          Guardar
        </Button>
        {credencial && !derivada && (
          <button
            type="button"
            onClick={() => {
              borrarCredencial(credencial.id)
              onClose()
            }}
            className="flex cursor-pointer items-center justify-center gap-1.5 text-[13px] font-semibold text-danger"
          >
            <Trash2 className="size-4" aria-hidden /> Borrar
          </button>
        )}
      </div>
    </Sheet>
  )
}

/** Mis credenciales, como una billetera: a mano para cuando hay que presentar un trámite. */
export function MisCredenciales() {
  const lista = useDemo(credencialesDe)
  const [abierta, setAbierta] = useState<string | 'nueva' | null>(null)
  const actual = lista.find((c) => c.id === abierta)
  return (
    <div className="flex flex-col gap-3">
      <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
        {lista.map((c) => (
          <button key={c.id} type="button" onClick={() => setAbierta(c.id)} className="w-[78%] max-w-72 shrink-0 cursor-pointer snap-start text-left press-card" aria-label={`${TIPOS_CREDENCIAL[c.tipo].label}: ${c.nombre}`}>
            <CredencialCard c={c} />
          </button>
        ))}
        <button type="button" onClick={() => setAbierta('nueva')} className="grid aspect-[1.586] w-[60%] max-w-56 shrink-0 cursor-pointer snap-start place-items-center rounded-2xl border-2 border-dashed border-line text-[13.5px] font-bold text-grafito-3 hover:border-grafito-3">
          <span className="flex flex-col items-center gap-1.5">
            <Plus className="size-5" aria-hidden /> Agregar
          </span>
        </button>
      </div>
      <p className="px-1 text-[12.5px] leading-snug text-muted">Matrícula, certificados de termofusión, títulos. Se adjuntan con un toque al trámite de un trabajo y a la carpeta para Ecogas.</p>
      <CredencialSheet key={abierta ?? ''} credencial={actual} open={!!abierta} onClose={() => setAbierta(null)} />
    </div>
  )
}

/** Elegir qué credenciales van con el trámite de un trabajo. Sugiere las que aplican. */
export function AdjuntarCredencialesSheet({ trabajo, open, onClose }: { trabajo: Trabajo; open: boolean; onClose: () => void }) {
  const lista = useDemo(credencialesDe)
  const sugeridas = lista.filter((c) => credencialSugerida(c, trabajo)).map((c) => c.id)
  const [elegidas, setElegidas] = useState<string[]>(trabajo.credenciales ?? sugeridas)
  return (
    <Sheet open={open} onClose={onClose} title="Credenciales para presentar">
      <div className="flex flex-col gap-3">
        <ul className="flex flex-col gap-2">
          {lista.map((c) => {
            const on = elegidas.includes(c.id)
            return (
              <li key={c.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => setElegidas((x) => (on ? x.filter((y) => y !== c.id) : [...x, c.id]))}
                  className={cn('flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-2.5 text-left', on ? 'border-grafito' : 'border-line')}
                >
                  {c.frente ? (
                    <img src={c.frente} alt="" className="aspect-[1.586] w-16 shrink-0 rounded-lg object-cover" />
                  ) : (
                    <span className="grid aspect-[1.586] w-16 shrink-0 place-items-center rounded-lg bg-grafito text-gas">
                      {c.tipo === 'matricula' ? <ShieldCheck className="size-5" aria-hidden /> : <IdCard className="size-5" aria-hidden />}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-bold">{c.nombre}</span>
                    <span className="block text-[12px] text-muted">{TIPOS_CREDENCIAL[c.tipo].label}</span>
                    {sugeridas.includes(c.id) && <Badge tone="gas" className="mt-1">Sugerida</Badge>}
                  </span>
                  <span className={cn('grid size-6 place-items-center rounded-md border-2', on ? 'border-grafito bg-grafito text-gas' : 'border-line')}>{on && <Check className="size-4" aria-hidden />}</span>
                </button>
              </li>
            )
          })}
        </ul>
        <Button
          variant="gas"
          block
          onClick={() => {
            adjuntarCredenciales(trabajo.id, elegidas)
            toast(`${elegidas.length} credencial${elegidas.length === 1 ? '' : 'es'} en la carpeta del trámite`, 'ok')
            onClose()
          }}
        >
          <BadgeCheck className="size-5" aria-hidden /> Adjuntar al trámite
        </Button>
        <p className="text-[12px] text-muted">Ecogas pide la credencial de termofusión de la marca que se instaló, junto con el DNI y la matrícula. Se cargan en Perfil → Mis credenciales.</p>
      </div>
    </Sheet>
  )
}
