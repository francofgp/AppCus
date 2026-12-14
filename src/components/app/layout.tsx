import type { CSSProperties, ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router'
import { ChevronLeft, CloudUpload, Home, Plus, Receipt, SignalHigh, UserRound, WifiOff, Building2 } from 'lucide-react'
import { setOffline } from '@/state/actions'
import { useDemo } from '@/state/store'
import { pendientes } from '@/state/selectors'
import { cn } from '@/lib/utils'

/** `en`: las rutas que cuentan como esa sección (la pestaña queda marcada también en el detalle). */
const TABS = [
  { to: '/app', icon: Home, label: 'Inicio', en: ['/app/avisos', '/app/calculadora'] },
  { to: '/app/viviendas', icon: Building2, label: 'Viviendas', en: ['/app/vivienda', '/app/trabajo'] },
  { to: '/app/nuevo', icon: Plus, label: 'Nuevo', aria: 'Nuevo trabajo', primary: true, en: [] },
  { to: '/app/presupuestos', icon: Receipt, label: 'Presupuestos', en: ['/app/presupuesto'] },
  { to: '/app/perfil', icon: UserRound, label: 'Perfil', en: ['/app/precios', '/app/fotos'] },
]

export function TabBar() {
  const { pathname } = useLocation()
  return (
    <nav aria-label="Secciones" className="absolute inset-x-0 bottom-0 z-30 border-t border-line bg-surface/92 pb-[max(var(--sab,0px),8px)] backdrop-blur-xl">
      <ul className="grid grid-cols-5 items-end px-2 pt-1.5">
        {TABS.map(({ to, icon: Icon, label, en, primary, aria }) => {
          const isActive = pathname === to || (to !== '/app' && pathname.startsWith(to)) || en.some((r) => pathname.startsWith(r))
          return (
            <li key={to} className="flex justify-center">
              <Link
                to={to}
                aria-label={aria}
                aria-current={isActive ? 'page' : undefined}
                className={cn('flex flex-col items-center gap-0.5 px-0.5 py-1 text-[10px] font-semibold whitespace-nowrap transition-colors min-[400px]:text-[10.5px]', isActive && !primary ? 'text-grafito' : 'text-muted')}
              >
                {primary ? (
                  <span className="-mt-5 grid size-13 place-items-center rounded-2xl bg-gas text-grafito shadow-[0_10px_22px_-8px_rgb(199_148_0/0.9)] press-card">
                    <Icon className="size-6" strokeWidth={2.6} />
                  </span>
                ) : (
                  <span className={cn('grid h-7 w-12 place-items-center rounded-full transition-colors', isActive && 'bg-gas-soft')}>
                    <Icon className="size-[21px]" />
                  </span>
                )}
                <span>{label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

/** Sin entrar no hay app: manda al registro de ejemplo. */
export function RequireEntered({ children }: { children: ReactNode }) {
  const entered = useDemo((s) => s.entered)
  return entered ? children : <Navigate to="/app/ingresar" replace />
}

/** Con el aviso de "sin señal" arriba, el contenido ya no tiene que esquivar la barra de estado. */
function useBannerStyle() {
  const show = useDemo((s) => s.offline || s.syncing)
  return show ? ({ '--sat': '0px' } as CSSProperties) : undefined
}

/** Layout con pestañas: el contenido scrollea por encima de la barra. */
export function AppLayout() {
  const style = useBannerStyle()
  return (
    <RequireEntered>
      <div className="relative flex h-full flex-col">
        <OfflineBanner />
        <div id="app-scroll" style={style} className="min-h-0 flex-1 overflow-y-auto pb-28 no-scrollbar">
          <Outlet />
        </div>
        <TabBar />
      </div>
    </RequireEntered>
  )
}

/**
 * Pantalla de detalle. La barra de abajo queda siempre, para volver al inicio con un toque; solo la esconden los
 * formularios de alta (`alta`), que tienen el botón de guardar abajo.
 */
export function Screen({ children, className, alta }: { children: ReactNode; className?: string; alta?: boolean }) {
  const style = useBannerStyle()
  return (
    <RequireEntered>
      <div className="relative flex h-full flex-col">
        <OfflineBanner />
        <div style={style} className={cn('min-h-0 flex-1 overflow-y-auto no-scrollbar', alta ? 'pb-10' : 'pb-28', className)}>
          {children}
        </div>
        {!alta && <TabBar />}
      </div>
    </RequireEntered>
  )
}

export function OfflineBanner() {
  const offline = useDemo((s) => s.offline)
  const syncing = useDemo((s) => s.syncing)
  const n = useDemo(pendientes)
  const show = offline || syncing
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          initial={{ height: 0 }}
          animate={{ height: 'auto', transition: { duration: 0.25, ease: [0.23, 1, 0.32, 1] } }}
          exit={{ height: 0, transition: { duration: 0.2 } }}
          className="shrink-0 overflow-hidden"
        >
          <div className={cn('flex items-center gap-2 px-4 pt-[calc(var(--sat,0px)+6px)] pb-2 text-[12.5px] font-semibold', syncing ? 'bg-info-soft text-info' : 'bg-grafito text-white')}>
            {syncing ? <CloudUpload className="size-4 animate-blink" aria-hidden /> : <WifiOff className="size-4 text-gas" aria-hidden />}
            <span className="flex-1">{syncing ? 'Volvió la señal. Subiendo…' : n ? `Sin señal · ${n} cambio${n === 1 ? '' : 's'} guardado${n === 1 ? '' : 's'} en el celular` : 'Sin señal · lo que cargues queda guardado en el celular'}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** Chip de señal para el encabezado: en el celular real es la forma de simular que no hay señal. */
export function SignalChip() {
  const offline = useDemo((s) => s.offline)
  return (
    <button
      type="button"
      onClick={() => setOffline(!offline)}
      aria-pressed={offline}
      aria-label={offline ? 'Sin señal (tocá para simular que volvió)' : 'Con señal (tocá para simular que no hay)'}
      className={cn('flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[12px] font-bold whitespace-nowrap transition-colors', offline ? 'border-grafito bg-grafito text-gas' : 'border-line bg-surface text-grafito-3')}
    >
      {offline ? <WifiOff className="size-4" aria-hidden /> : <SignalHigh className="size-4" aria-hidden />}
      {offline ? 'Sin señal' : 'Con señal'}
    </button>
  )
}

export function ScreenHeader({ title, back, right, className }: { title?: ReactNode; back?: string | true | (() => void); right?: ReactNode; className?: string }) {
  const navigate = useNavigate()
  return (
    <header className={cn('sticky top-0 z-20 flex items-center gap-2 bg-bg/90 px-3 pt-[calc(var(--sat,0px)+6px)] pb-2 backdrop-blur-xl', className)}>
      {back && (
        <button
          type="button"
          onClick={() => (typeof back === 'function' ? back() : back === true ? navigate(-1) : navigate(back))}
          aria-label="Volver"
          className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-fg hover:bg-surface-2"
        >
          <ChevronLeft className="size-6" />
        </button>
      )}
      <h1 className={cn('flex-1 truncate text-[17px] font-bold', !back && 'pl-2')}>{title}</h1>
      {right}
    </header>
  )
}
