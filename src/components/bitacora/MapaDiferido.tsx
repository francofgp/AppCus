import { lazy, Suspense, type ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const Mapa = lazy(() => import('./Mapa').then((m) => ({ default: m.Mapa })))

/** Leaflet pesa: el mapa se baja recién cuando se abre. */
export function MapaDiferido(props: ComponentProps<typeof Mapa>) {
  return (
    <Suspense fallback={<div className={cn('grid place-items-center rounded-3xl bg-surface-2 text-[13px] text-muted', props.className)}>Cargando el mapa…</div>}>
      <Mapa {...props} />
    </Suspense>
  )
}
