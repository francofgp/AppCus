import { useEffect, useState, type ReactNode } from 'react'
import { openDemoSheet, useIsDesktop } from '@/lib/useIsDesktop'
import { BatteryFull, Play, SignalHigh, WifiOff, X } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { ScreenRoot } from '@/components/ui/overlay'
import { Switch, Wordmark } from '@/components/ui/primitives'
import { setOffline } from '@/state/actions'
import { useDemo } from '@/state/store'
import { pendientes } from '@/state/selectors'
import { cn } from '@/lib/utils'
import { DemoBar } from './DemoBar'
import { TourList } from './tour'

function StatusBar() {
  const offline = useDemo((s) => s.offline)
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(t)
  }, [])
  return (
    <>
      <div className={cn('pointer-events-none absolute inset-x-0 top-0 z-[70] flex h-11 items-center justify-between px-8 text-[14px] font-semibold', offline ? 'text-white' : 'text-fg')}>
        <span className="tabular">{now.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false })}</span>
        <span className="flex items-center gap-1">
          {offline ? (
            <span className="flex items-center gap-1 text-[11px] font-bold text-gas">
              <WifiOff className="size-4" /> Sin señal
            </span>
          ) : (
            <SignalHigh className="size-4" />
          )}
          <BatteryFull className="size-5" />
        </span>
      </div>
      <span className="pointer-events-none absolute left-1/2 top-2.5 z-[70] h-7 w-28 -translate-x-1/2 rounded-full bg-black" />
    </>
  )
}

/** Interruptor de la demo para simular que no hay señal (en un sótano, en el gabinete del medidor). */
export function OfflineToggle({ className }: { className?: string }) {
  const offline = useDemo((s) => s.offline)
  const syncing = useDemo((s) => s.syncing)
  const n = useDemo(pendientes)
  return (
    <label className={cn('flex items-center gap-3 rounded-2xl border border-line bg-surface/90 px-4 py-3 backdrop-blur', className)}>
      <WifiOff className={cn('size-5', offline ? 'text-danger' : 'text-muted')} aria-hidden />
      <span className="flex-1">
        <span className="block text-[14px] font-bold">Sin señal</span>
        <span className="block text-[12px] text-muted">{syncing ? 'Subiendo…' : offline ? `${n} cambio${n === 1 ? '' : 's'} esperando la señal` : 'Simulá un sótano o un gabinete sin señal'}</span>
      </span>
      <Switch checked={offline} onChange={setOffline} label="Sin señal" />
    </label>
  )
}

function PitchPanel() {
  return (
    <aside className="flex max-w-[440px] flex-col gap-5 short:gap-3">
      <Wordmark />
      <h1 className="font-display text-[44px] text-grafito text-balance mid:text-[36px] short:text-[30px]">
        La historia de cada instalación, <span className="bg-gas px-1.5 box-decoration-clone">vivienda por vivienda.</span>
      </h1>
      <TourList maxExtras={6} />
      <div className="flex items-center gap-5 rounded-3xl border border-line bg-surface/80 p-4 backdrop-blur mid:hidden">
        <div className="rounded-2xl bg-white p-2">
          <QRCodeSVG value={`${window.location.origin}/app`} size={76} fgColor="#1f1d1a" title="Código QR para abrir la demo en el celular" />
        </div>
        <div className="text-sm">
          <p className="font-bold">Probala en tu celular</p>
          <p className="mt-1 text-muted">Escaneá el código. Ahí "Sacar foto" abre la cámara de verdad.</p>
        </div>
      </div>
    </aside>
  )
}

const TOUR_KEY = 'bitacora-recorrido-visto'

/** En el celular no hay panel al costado: la primera vez, un cartel invita al recorrido guiado. */
function TourHint() {
  const [show, setShow] = useState(() => !localStorage.getItem(TOUR_KEY))
  if (!show) return null
  const close = () => {
    localStorage.setItem(TOUR_KEY, '1')
    setShow(false)
  }
  return (
    <div className="absolute inset-x-3 bottom-[calc(var(--sab,0px)+84px)] z-[66] rounded-3xl bg-grafito p-4 text-white shadow-2xl" role="dialog" aria-label="Recorrido guiado">
      <button type="button" onClick={close} aria-label="Cerrar" className="absolute top-3 right-3 grid size-8 cursor-pointer place-items-center rounded-full bg-white/10">
        <X className="size-4" />
      </button>
      <p className="text-[11px] font-extrabold tracking-[0.16em] text-gas">PROTOTIPO PARA CUSCUS</p>
      <p className="mt-1 pr-8 font-display text-[22px]">Recorrido de 3 minutos</p>
      <p className="mt-1 text-[13px] text-white/80">Una casa con historia, un arreglo sin señal y la carpeta para Ecogas. Todo con datos inventados.</p>
      <button
        type="button"
        onClick={() => {
          close()
          openDemoSheet()
        }}
        className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gas py-3 text-[15px] font-bold text-grafito"
      >
        <Play className="size-4" /> Empezar el recorrido
      </button>
    </div>
  )
}

/**
 * En mobile la app ocupa toda la pantalla. En desktop se muestra dentro de un celular,
 * con el recorrido al costado y el interruptor de señal abajo.
 */
export function DemoShell({ children }: { children: ReactNode }) {
  const desktop = useIsDesktop()

  if (!desktop) {
    return (
      <>
        <div className="h-dvh [--sat:env(safe-area-inset-top)] [--sab:env(safe-area-inset-bottom)]">
          <ScreenRoot>
            {children}
            <TourHint />
          </ScreenRoot>
        </div>
        <DemoBar floating />
      </>
    )
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[radial-gradient(1100px_600px_at_12%_8%,rgb(242_183_5/0.12),transparent),radial-gradient(900px_520px_at_92%_92%,rgb(31_29_26/0.08),transparent)]">
      <DemoBar />
      <div className="relative flex flex-1 items-center justify-center gap-16 px-10 py-6 short:py-4">
        <PitchPanel />
        <div className="flex flex-col items-center gap-3">
          <div className="relative shrink-0 rounded-[58px] bg-[#141311] p-[11px] shadow-[0_40px_80px_-20px_rgb(31_29_26/0.45),inset_0_0_0_2px_#3a3631] short:rounded-[50px] short:p-[9px]">
            <div className="absolute -left-[3px] top-32 h-12 w-[3px] rounded-l bg-[#3a3631]" />
            <div className="absolute -left-[3px] top-48 h-16 w-[3px] rounded-l bg-[#3a3631]" />
            <div className="absolute -right-[3px] top-40 h-20 w-[3px] rounded-r bg-[#3a3631]" />
            <div className="relative aspect-[390/844] h-[min(820px,calc(100dvh-190px))] overflow-hidden rounded-[47px] bg-bg [--sat:44px] [--sab:18px]">
              <StatusBar />
              <ScreenRoot>{children}</ScreenRoot>
              <div className="pointer-events-none absolute bottom-2 left-1/2 z-[70] h-1.5 w-32 -translate-x-1/2 rounded-full bg-fg/80" />
            </div>
          </div>
          <OfflineToggle className="w-[min(390px,100%)]" />
        </div>
      </div>
    </div>
  )
}
