import { AnimatePresence, motion } from 'motion/react'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { CheckCircle2, Info, X } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Las capas (sheets, drawers, toasts) se montan dentro de la "pantalla" (el celular en desktop),
 * no del viewport, para que queden dentro del marco.
 */
const OverlayContext = createContext<HTMLElement | null>(null)

type Toast = { id: number; text: string; tone: 'ok' | 'info' }

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const TOAST_MS = 2800
// Curva de drawer de iOS (Ionic): arranca rápido y frena largo.
const EASE_DRAWER = [0.32, 0.72, 0, 1] as const

export function ScreenRoot({ children, className }: { children: ReactNode; className?: string }) {
  const [el, setEl] = useState<HTMLElement | null>(null)
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(0)

  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), [])

  useEffect(() => {
    const on = (e: Event) => {
      const { text, tone } = (e as CustomEvent<{ text: string; tone: Toast['tone'] }>).detail
      const id = ++nextId.current
      setToasts((t) => [...t, { id, text, tone }])
      // Si la pestaña no está visible, el toast espera: nadie lo vio todavía.
      const expire = () => (document.hidden ? setTimeout(expire, 1000) : dismiss(id))
      setTimeout(expire, TOAST_MS)
    }
    window.addEventListener('bitacora:toast', on)
    return () => window.removeEventListener('bitacora:toast', on)
  }, [dismiss])

  return (
    <OverlayContext.Provider value={el}>
      <div className={cn('relative isolate h-full w-full overflow-hidden', className)}>
        {children}
        <div ref={setEl} className="pointer-events-none absolute inset-0 z-50" />
        <div role="status" aria-live="polite" className="pointer-events-none absolute inset-x-0 top-0 z-[60] flex flex-col items-center gap-2 px-4 pt-[calc(var(--sat,0px)+10px)]">
          <AnimatePresence>
            {toasts.map((t) => (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: -16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1, transition: { type: 'spring', duration: 0.35, bounce: 0 } }}
                exit={{ opacity: 0, y: -12, scale: 0.98, transition: { duration: 0.18, ease: EASE_OUT } }}
                drag="y"
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={{ top: 0.6, bottom: 0.1 }}
                onDragEnd={(_, info) => (info.offset.y < -16 || info.velocity.y < -300) && dismiss(t.id)}
                className="pointer-events-auto flex cursor-grab items-center gap-2 rounded-2xl bg-grafito/95 px-4 py-3 text-sm font-medium text-white shadow-xl backdrop-blur active:cursor-grabbing"
              >
                {t.tone === 'ok' ? <CheckCircle2 className="size-4 text-gas" /> : <Info className="size-4 text-white/70" />}
                {t.text}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </OverlayContext.Provider>
  )
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Esc cierra; al abrir, el foco entra al diálogo y Tab no se escapa; al cerrar, vuelve a donde estaba.
 */
function useDialogo(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  const cerrar = useRef(onClose)
  useEffect(() => {
    cerrar.current = onClose
  })
  useEffect(() => {
    if (!open) return
    const previo = document.activeElement as HTMLElement | null
    const raf = requestAnimationFrame(() => ref.current?.focus())
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return cerrar.current()
      if (e.key !== 'Tab' || !ref.current) return
      const items = [...ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)]
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', onKey)
      previo?.focus?.()
    }
  }, [open])
  return ref
}

export function Sheet({ open, onClose, children, title, className }: { open: boolean; onClose: () => void; children: ReactNode; title: string; className?: string }) {
  const el = useContext(OverlayContext)
  const ref = useDialogo(open, onClose)
  if (!el) return null
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="pointer-events-auto absolute inset-0">
          <motion.div
            className="absolute inset-0 bg-grafito/45 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.25, ease: EASE_OUT } }}
            exit={{ opacity: 0, transition: { duration: 0.15, ease: EASE_OUT } }}
            onClick={onClose}
          />
          <motion.div
            ref={ref}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={cn('absolute inset-x-0 bottom-0 mx-auto outline-none max-h-[90%] max-w-2xl overflow-y-auto rounded-t-[28px] bg-surface px-5 pt-3 pb-[max(var(--sab,0px),20px)] shadow-2xl no-scrollbar', className)}
            initial={{ y: '100%' }}
            animate={{ y: 0, transition: { duration: 0.32, ease: EASE_DRAWER } }}
            exit={{ y: '100%', transition: { duration: 0.2, ease: EASE_DRAWER } }}
          >
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" />
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold">{title}</h2>
              <button type="button" onClick={onClose} aria-label="Cerrar" className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-surface-2">
                <X className="size-4" />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    el,
  )
}

/** Panel lateral para la PC (en pantallas chicas ocupa todo el ancho). */
export function Drawer({ open, onClose, children, title, className }: { open: boolean; onClose: () => void; children: ReactNode; title: string; className?: string }) {
  const el = useContext(OverlayContext)
  const ref = useDialogo(open, onClose)
  if (!el) return null
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="pointer-events-auto absolute inset-0">
          <motion.div
            className="absolute inset-0 bg-grafito/35"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.2, ease: EASE_OUT } }}
            exit={{ opacity: 0, transition: { duration: 0.15, ease: EASE_OUT } }}
            onClick={onClose}
          />
          <motion.div
            ref={ref}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={cn('absolute inset-y-0 right-0 flex w-full max-w-lg flex-col bg-surface shadow-2xl outline-none', className)}
            initial={{ x: '100%' }}
            animate={{ x: 0, transition: { duration: 0.3, ease: EASE_DRAWER } }}
            exit={{ x: '100%', transition: { duration: 0.2, ease: EASE_DRAWER } }}
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="text-base font-bold">{title}</h2>
              <button type="button" onClick={onClose} aria-label="Cerrar" className="grid size-9 cursor-pointer place-items-center rounded-full text-muted hover:bg-surface-2">
                <X className="size-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    el,
  )
}
