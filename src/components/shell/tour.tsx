import { motion } from 'motion/react'
import { useLocation, useNavigate } from 'react-router'
import { ChevronRight, CloudUpload, FolderOpen, History, LogIn, Search, Share2, WifiOff } from 'lucide-react'
import { entrar, setConMatricula, setOffline } from '@/state/actions'
import { getState } from '@/state/store'
import { cn } from '@/lib/utils'

/** Recorrido sugerido: lo usan el panel de escritorio, la portada y la hoja "DEMO" del celular. */
type Step = { id: string; icon: typeof LogIn; title: string; text: string; to?: string; run?: () => void; match?: string; simular?: boolean }

const STEPS: Step[] = [
  { id: 'entrar', icon: LogIn, title: 'Entrá como Cuscus', text: 'Registro de ejemplo: gasista, propietario o inmobiliaria.', to: '/app/ingresar', match: '/app/ingresar' },
  { id: 'buscar', icon: Search, title: 'Llegás a una casa y la buscás', text: 'Mendoza 1450: aparece todo lo que se hizo desde 2016.', to: '/app/viviendas?q=mendoza', match: '/app/viviendas' },
  { id: 'historia', icon: History, title: 'Quién era el dueño y quién firmó', text: 'La casa se vendió y está alquilada, pero el legajo sigue con el dueño y el matriculado de 2016.', to: '/app/vivienda/v-mendoza?tab=personas', match: '/app/vivienda' },
  { id: 'offline', icon: WifiOff, title: 'Registrás el arreglo sin señal', text: 'Fotos de antes, durante y después, materiales y la prueba. Queda guardado en el celular.', run: () => setOffline(true), to: '/app/trabajo/t-m5', match: '/app/trabajo', simular: true },
  { id: 'sync', icon: CloudUpload, title: 'Vuelve la señal y se sube', text: 'Lo que cargaste sin señal se sincroniza solo.', run: () => setOffline(false), simular: true },
  { id: 'pc', icon: FolderOpen, title: 'En la PC, la carpeta para Ecogas', text: 'Las fotos ordenadas por tramo, el plano y el número de trámite, listos para subir.', to: '/escritorio?v=v-mendoza&carpeta=t-m5', match: '/escritorio' },
  { id: 'perfil', icon: Share2, title: 'Compartís tu perfil', text: 'Tus trabajos como un CV online, sin direcciones ni nombres de clientes.', to: '/perfil/cuscus', match: '/perfil' },
]

const EXTRAS: { label: string; to: string; run?: () => void }[] = [
  { label: 'Mapa de trabajos', to: '/app/viviendas?vista=mapa' },
  { label: 'Calculadora y pedido', to: '/app/calculadora?trabajo=t-m5' },
  { label: 'Vista del propietario', to: '/propietario?como=propietario&v=v-mendoza' },
  { label: 'Con matrícula (2027)', to: '/app/perfil', run: () => !getState().conMatricula && setConMatricula(true) },
  { label: 'Anomalía con plazo vencido', to: '/app/vivienda/v-entrerios' },
  { label: 'Lote subdividido', to: '/app/vivienda/v-catamarca2' },
  { label: 'Cargar un trabajo viejo', to: '/app/nuevo?vivienda=v-gpaz&viejo=1' },
  { label: 'Vivienda nueva con un link de Maps', to: '/app/vivienda/nueva' },
]

function useGo() {
  const navigate = useNavigate()
  return (step: { id?: string; to?: string; run?: () => void }) => {
    if (step.id !== 'entrar' && !getState().entered) entrar('gasista')
    step.run?.()
    if (step.to) navigate(step.to)
  }
}

export function TourList({ compact, onNavigate, extras = true, maxExtras }: { compact?: boolean; onNavigate?: () => void; extras?: boolean; maxExtras?: number }) {
  const { pathname } = useLocation()
  const go = useGo()
  const activeIndex = STEPS.findIndex((s) => s.match && (pathname === s.match || pathname.startsWith(`${s.match}/`)))
  return (
    <div className="flex flex-col gap-2">
      <ol className="flex flex-col gap-0.5" aria-label="Recorrido sugerido">
        {STEPS.map((step, i) => {
          const active = i === activeIndex
          const Icon = step.icon
          return (
            <li key={step.id}>
              <button
                type="button"
                onClick={() => {
                  go(step)
                  onNavigate?.()
                }}
                aria-current={active ? 'step' : undefined}
                className={cn('group relative flex w-full cursor-pointer items-center gap-3.5 rounded-2xl px-3 text-left transition-colors hover:bg-surface/70', compact ? 'py-2' : 'py-2 short:py-1.5')}
              >
                {active && <motion.span layoutId={compact ? 'tour-step-m' : 'tour-step'} className="absolute inset-0 rounded-2xl border border-line bg-surface shadow-sm" transition={{ type: 'spring', duration: 0.35, bounce: 0 }} />}
                <span className={cn('relative grid size-10 shrink-0 place-items-center rounded-xl transition-colors', active ? 'bg-gas text-grafito' : 'bg-surface-2 text-grafito-3')}>
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="relative flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 text-[15px] font-bold">
                    <span className="tabular text-xs font-extrabold text-muted">{i + 1}</span> {step.title}
                    {step.simular && <span className="rounded-md bg-grafito px-1.5 py-0.5 text-[10px] font-extrabold tracking-wider text-gas">SIMULAR</span>}
                  </span>
                  <span className={cn('block text-[13px] leading-snug text-muted', compact ? 'line-clamp-2' : 'short:line-clamp-1')}>{step.text}</span>
                </span>
                <ChevronRight className={cn('relative size-4 shrink-0 text-muted transition-transform duration-150 group-hover:translate-x-0.5', active && 'text-fg')} aria-hidden />
              </button>
            </li>
          )
        })}
      </ol>
      {extras && (
        <div className="flex flex-wrap items-center gap-1.5 px-3 tiny:hidden">
          <span className="text-[12px] font-semibold text-muted">Más para probar:</span>
          {EXTRAS.slice(0, maxExtras).map((x) => (
            <button
              key={x.label}
              type="button"
              onClick={() => {
                go(x)
                onNavigate?.()
              }}
              className="cursor-pointer rounded-full border border-line bg-surface px-2.5 py-1 text-[12px] font-semibold hover:border-grafito-3"
            >
              {x.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
