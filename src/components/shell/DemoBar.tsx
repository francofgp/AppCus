import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { NavLink } from 'react-router'
import { Globe, Home, Monitor, RotateCcw, Smartphone, UserRound, X } from 'lucide-react'
import { resetDemo } from '@/state/actions'
import { cn } from '@/lib/utils'
import { TourList } from './tour'

const VISTAS = [
  { to: '/', icon: Globe, label: 'Portada', text: 'Qué es la demo y el recorrido sugerido.' },
  { to: '/app', icon: Smartphone, label: 'Celular', text: 'La app en la obra: viviendas, trabajos, fotos y sin señal.' },
  { to: '/escritorio', icon: Monitor, label: 'PC', text: 'La misma cuenta en la compu: plano, carpeta para Ecogas, impresión.' },
  { to: '/perfil/cuscus', icon: UserRound, label: 'Perfil público', text: 'Lo que ve un cliente cuando le compartís el link.' },
  { to: '/propietario', icon: Home, label: 'Propietario', text: 'La página simple del dueño o la inmobiliaria: solo mirar y avisar cambios.' },
] as const

/**
 * Barra de la demo: cambia de vista. En desktop va arriba; en mobile es una pestaña al costado
 * que abre la lista de vistas.
 */
export function DemoBar({ floating }: { floating?: boolean }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => setOpen(true)
    window.addEventListener('bitacora:demo-open', on)
    return () => window.removeEventListener('bitacora:demo-open', on)
  }, [])

  if (floating) {
    return (
      <>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ver las vistas de la demo"
          className="no-print fixed right-0 top-[38%] z-[80] cursor-pointer rounded-l-xl bg-grafito/90 px-1.5 py-3 text-[10px] font-extrabold tracking-[0.18em] text-gas shadow-lg backdrop-blur [writing-mode:vertical-rl]"
        >
          DEMO
        </button>
        <AnimatePresence>
          {open && (
            <div className="fixed inset-0 z-[90]">
              <motion.div className="absolute inset-0 bg-grafito/45" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="Vistas de la demo"
                initial={{ y: '100%' }}
                animate={{ y: 0, transition: { duration: 0.32, ease: [0.32, 0.72, 0, 1] } }}
                exit={{ y: '100%', transition: { duration: 0.2 } }}
                className="absolute inset-x-0 bottom-0 max-h-[90dvh] overflow-y-auto rounded-t-[28px] bg-surface px-5 pt-4 pb-[max(env(safe-area-inset-bottom),20px)]"
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-extrabold tracking-[0.16em] text-gas-deep">PROTOTIPO PARA CUSCUS</p>
                    <h2 className="mt-1 text-lg font-bold leading-tight">Recorrido de 3 minutos</h2>
                    <p className="mt-1 text-[13px] text-muted">Todo es una demo con datos inventados. Lo que hacés en una vista aparece en las otras (en este mismo navegador).</p>
                  </div>
                  <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar" className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-surface-2">
                    <X className="size-4" />
                  </button>
                </div>
                <TourList compact onNavigate={() => setOpen(false)} />
                <h3 className="mt-5 mb-1 px-1 text-[12px] font-extrabold tracking-[0.14em] text-muted">VISTAS</h3>
                <nav className="flex flex-col gap-1" aria-label="Vistas de la demo">
                  {VISTAS.map(({ to, icon: Icon, label, text }) => (
                    <NavLink
                      key={to}
                      to={to}
                      end={to === '/'}
                      onClick={() => setOpen(false)}
                      className={({ isActive }) => cn('flex items-center gap-3 rounded-2xl px-3 py-2.5 press-row', isActive && 'bg-brand-soft')}
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-grafito">
                        <Icon className="size-5" />
                      </span>
                      <span className="flex-1">
                        <span className="block text-[15px] font-bold">{label}</span>
                        <span className="block text-[13px] leading-snug text-muted">{text}</span>
                      </span>
                    </NavLink>
                  ))}
                </nav>
                <div className="mt-4 border-t border-line pt-4">
                  <button type="button" onClick={() => { resetDemo(); setOpen(false) }} className="flex cursor-pointer items-center gap-1.5 text-[13px] font-semibold text-fg">
                    <RotateCcw className="size-4" /> Reiniciar demo
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </>
    )
  }

  return (
    <header className="no-print sticky top-0 z-40 border-b border-white/10 bg-grafito text-white">
      <div className="flex h-11 items-center gap-4 px-4">
        <span className="flex items-center gap-2 text-[12px] font-semibold text-white/70">
          <span className="rounded-md bg-gas px-1.5 py-0.5 text-[10px] font-extrabold tracking-[0.16em] text-grafito">PROTOTIPO</span>
          <span className="hidden xl:inline">Bitácora · para Cuscus · datos inventados</span>
        </span>
        <nav className="mx-auto flex items-center gap-0.5" aria-label="Vistas de la demo">
          {VISTAS.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                cn('flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-semibold transition-colors', isActive ? 'bg-white text-grafito' : 'text-white/75 hover:bg-white/10 hover:text-white')
              }
            >
              <Icon className="size-3.5" /> {label}
            </NavLink>
          ))}
        </nav>
        <span className="hidden text-[12px] text-white/55 2xl:inline">Tip: abrí el celular y la PC en dos pestañas</span>
        <button type="button" onClick={resetDemo} className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-[12px] font-semibold text-white/75 hover:bg-white/10 hover:text-white">
          <RotateCcw className="size-3.5" /> Reiniciar
        </button>
      </div>
    </header>
  )
}
