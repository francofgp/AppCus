import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { RUBROS_PROXIMOS, TIPOS_TRABAJO } from '@/data/catalogo'
import type { TipoTrabajo } from '@/data/types'
import { cn } from '@/lib/utils'
import { useDemo } from '@/state/store'
import { trabajosDe } from '@/state/selectors'

type Filtro = TipoTrabajo | 'propio' | 'anomalia'

/** Los tipos propios del gasista van todos juntos en "Otros". */
const filtroDe = (tipo: string): Filtro => (tipo in TIPOS_TRABAJO ? (tipo as TipoTrabajo) : 'propio')

const COLOR: Record<Filtro, string> = {
  instalacion: 'var(--color-grafito)',
  ampliacion: 'var(--color-gas-deep)',
  rehabilitacion: 'var(--color-info)',
  reparacion: 'var(--color-warn)',
  service: 'var(--color-ok)',
  artefacto: 'var(--color-grafito-3)',
  propio: 'var(--color-muted)',
  anomalia: 'var(--color-danger)',
}

const FILTROS: { id: Filtro; label: string }[] = [
  ...(['instalacion', 'ampliacion', 'rehabilitacion', 'reparacion', 'service', 'artefacto'] as TipoTrabajo[]).map((id) => ({ id, label: TIPOS_TRABAJO[id].corto })),
  { id: 'propio', label: 'Otros' },
  { id: 'anomalia', label: 'Anomalía abierta' },
]

/** Un punto por cada lugar trabajado, con filtro por tipo de trabajo. Mapa de OpenStreetMap (gratis, sin clave). */
export function Mapa({ onSelect, className }: { onSelect: (viviendaId: string) => void; className?: string }) {
  const s = useDemo((st) => st)
  const [activos, setActivos] = useState<Set<Filtro>>(() => new Set(FILTROS.map((f) => f.id)))
  const el = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const layer = useRef<L.LayerGroup | null>(null)
  const encuadre = useRef<string | null>(null)
  const select = useRef(onSelect)
  useEffect(() => {
    select.current = onSelect
  })

  const puntos = useMemo(
    () =>
      s.viviendas.flatMap((v) => {
        const trabajos = trabajosDe(s, v.id)
        const abierta = s.anomalias.some((a) => a.viviendaId === v.id && a.estado !== 'resuelta')
        const tipos = new Set<Filtro>(trabajos.map((t) => filtroDe(t.tipo)))
        if (abierta) tipos.add('anomalia')
        if (![...tipos].some((t) => activos.has(t))) return []
        const color: Filtro = abierta && activos.has('anomalia') ? 'anomalia' : filtroDe(trabajos.find((t) => activos.has(filtroDe(t.tipo)))?.tipo ?? 'instalacion')
        return [{ v, color, ultimo: trabajos[0] }]
      }),
    [s, activos],
  )

  useEffect(() => {
    if (!el.current) return
    const m = L.map(el.current, { zoomControl: true, attributionControl: true }).setView([-32.415, -63.245], 14)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m)
    layer.current = L.layerGroup().addTo(m)
    map.current = m
    return () => {
      m.remove()
      map.current = null
      encuadre.current = null
    }
  }, [])

  useEffect(() => {
    const m = map.current
    const g = layer.current
    if (!m || !g) return
    g.clearLayers()
    for (const { v, color, ultimo } of puntos) {
      const icon = L.divIcon({
        className: '',
        html: `<span style="display:block;width:22px;height:22px;border-radius:999px;background:${COLOR[color]};border:3px solid #fffdf8;box-shadow:0 2px 6px rgb(0 0 0/.35)"></span>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      })
      // Texto plano (textContent), nunca HTML: la dirección y el título los escribe el usuario.
      const tip = document.createElement('div')
      const b = document.createElement('b')
      b.textContent = v.direccion
      tip.append(b)
      if (ultimo) {
        const linea = document.createElement('div')
        linea.textContent = ultimo.titulo
        tip.append(linea)
      }
      L.marker([v.gps.lat, v.gps.lng], { icon, title: v.direccion, keyboard: true })
        .bindTooltip(tip, { direction: 'top', offset: [0, -10] })
        .on('click', () => select.current(v.id))
        .addTo(g)
    }
    // Se reencuadra al abrir y al cambiar el filtro; no con cualquier cambio del estado (perdería el zoom de la persona).
    const filtro = [...activos].sort().join()
    if (puntos.length && encuadre.current !== filtro) {
      encuadre.current = filtro
      m.fitBounds(L.latLngBounds(puntos.map((p) => [p.v.gps.lat, p.v.gps.lng])), { padding: [36, 36], maxZoom: 16 })
    }
  }, [puntos, activos])

  const toggle = (f: Filtro) =>
    setActivos((prev) => {
      const next = new Set(prev)
      if (next.has(f)) next.delete(f)
      else next.add(f)
      return next
    })

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por tipo de trabajo">
        {FILTROS.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={activos.has(f.id)}
            onClick={() => toggle(f.id)}
            className={cn('flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-[12.5px] font-bold transition-colors', activos.has(f.id) ? 'border-grafito bg-surface text-fg' : 'border-line bg-surface-2 text-muted line-through')}
          >
            <span className="size-2.5 rounded-full" style={{ background: COLOR[f.id] }} aria-hidden />
            {f.label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[12px] font-semibold text-muted">Otros rubros:</span>
        {RUBROS_PROXIMOS.map((r) => (
          <span key={r} className="rounded-full border border-dashed border-line px-2.5 py-1 text-[12px] font-semibold text-muted">
            {r} · Próximamente
          </span>
        ))}
      </div>
      <div ref={el} role="region" aria-label={`Mapa con ${puntos.length} lugares`} className="relative z-0 min-h-[360px] flex-1 overflow-hidden rounded-2xl border border-line" />
      <p className="text-[12px] text-muted">
        {puntos.length} {puntos.length === 1 ? 'lugar' : 'lugares'} · tocá un punto para abrir la vivienda. Mapa de OpenStreetMap.
      </p>
    </div>
  )
}
