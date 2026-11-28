import type { Tramo } from '@/data/plano'
import { cn } from '@/lib/utils'

/**
 * Plano de ejemplo de Mendoza 1450, con la convención de los planos de gas: cañería en rojo,
 * ventilaciones en verde, lo existente en trazo discontinuo y lo nuevo en línea continua.
 * Las coordenadas de los pines van en % del plano (viewBox 400 × 280).
 */
export type Pin = { id: string; x: number; y: number; label: string; tone?: 'antes' | 'durante' | 'despues'; active?: boolean }

const ROJO = 'var(--color-plano)'
const VERDE = 'var(--color-plano-vent)'
const MURO = '#2c2925'

/** La potencia va al costado para no pisar la cañería que llega desde abajo. */
function Artefacto({ x, y, code, sub, abajo }: { x: number; y: number; code: string; sub: string; abajo?: boolean }) {
  return (
    <g>
      <rect x={x - 9} y={y - 7} width="18" height="14" rx="1.5" fill="#fffdf8" stroke={MURO} strokeWidth="1.4" />
      <text x={x} y={y + 3} textAnchor="middle" fontSize="7" fontWeight="800" fill={MURO}>
        {code}
      </text>
      <text x={abajo ? x : x + 12} y={abajo ? y + 15 : y + 2.5} textAnchor={abajo ? 'middle' : 'start'} fontSize="5.5" fill="#69625a">
        {sub}
      </text>
    </g>
  )
}

function Etiqueta({ x, y, t, nuevo }: { x: number; y: number; t: string; nuevo?: boolean }) {
  return (
    <g>
      <circle cx={x} cy={y} r="6.5" fill={nuevo ? ROJO : '#fffdf8'} stroke={ROJO} strokeWidth="1.4" />
      <text x={x} y={y + 2.6} textAnchor="middle" fontSize="7.5" fontWeight="800" fill={nuevo ? '#fffdf8' : ROJO}>
        {t}
      </text>
    </g>
  )
}

const ROOMS: { x: number; y: number; name: string }[] = [
  { x: 200, y: 45, name: 'PATIO' },
  { x: 70, y: 136, name: 'LAVADERO' },
  { x: 192, y: 124, name: 'COCINA' },
  { x: 260, y: 112, name: 'BAÑO' },
  { x: 335, y: 112, name: 'DORMITORIO 2' },
  { x: 65, y: 205, name: 'GARAJE' },
  { x: 185, y: 210, name: 'LIVING' },
  { x: 320, y: 195, name: 'DORMITORIO 1' },
]

export function Plano({
  pins = [],
  onPin,
  highlight,
  className,
}: {
  pins?: Pin[]
  onPin?: (id: string) => void
  highlight?: Tramo
  className?: string
}) {
  const dim = (t: Tramo) => (highlight && highlight !== t ? 0.25 : 1)
  return (
    <div className={cn('papel-plano relative aspect-[400/280] w-full overflow-hidden rounded-2xl border border-line', className)}>
      <svg viewBox="0 0 400 280" className="absolute inset-0 size-full" role="img" aria-label="Plano de ejemplo de la instalación de gas, con los tramos A a E">
        {/* Muros */}
        <rect x="20" y="20" width="360" height="230" fill="none" stroke={MURO} strokeWidth="4" />
        <rect x="20" y="20" width="360" height="50" fill="#2f7a4f" opacity="0.05" />
        <path d="M20 70H380M20 150H380M110 70V250M230 70V150M290 70V150M260 150V250" stroke={MURO} strokeWidth="3" fill="none" />
        {/* Puertas (huecos) */}
        <path d="M128 150h20M300 150h20M228 196v20M110 120v18M86 70h20M330 70h20" stroke="#fffdf8" strokeWidth="5" />
        <path d="M60 250h40" stroke="#fffdf8" strokeWidth="5" />
        {ROOMS.map((r) => (
          <text key={r.name} x={r.x} y={r.y} textAnchor="middle" fontSize="8" fontWeight="700" letterSpacing="0.6" fill="#8a8277">
            {r.name}
          </text>
        ))}
        {/* Calle */}
        <path d="M0 262H400" stroke="#8a8277" strokeWidth="1" strokeDasharray="6 4" />
        <text x="200" y="274" textAnchor="middle" fontSize="8" fontWeight="800" letterSpacing="2" fill="#69625a">
          CALLE MENDOZA · LÍNEA MUNICIPAL
        </text>
        {/* Ventilaciones */}
        <rect x="140" y="66" width="20" height="8" fill={VERDE} opacity="0.85" />
        <rect x="50" y="66" width="20" height="8" fill={VERDE} opacity="0.85" />
        <path d="M24 94h-10" stroke={VERDE} strokeWidth="3" />
        {/* Cañería existente (discontinua) */}
        <g stroke={ROJO} strokeWidth="2.6" fill="none" strokeDasharray="6 3.5" strokeLinecap="round">
          <path d="M40 246V150" opacity={dim('A')} />
          <path d="M40 150V104" opacity={dim('B')} />
          <path d="M40 150H150V92" opacity={dim('C')} />
          <path d="M150 150H205" opacity={dim('D')} />
        </g>
        {/* Cañería nueva (continua) */}
        <path d="M205 150H268V243H318" stroke={ROJO} strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={dim('E')} />
        {[
          [40, 150],
          [150, 150],
          [205, 150],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill={ROJO} />
        ))}
        {/* Medidor */}
        <rect x="30" y="240" width="20" height="14" rx="1.5" fill="#fffdf8" stroke={MURO} strokeWidth="1.6" />
        <text x="40" y="250" textAnchor="middle" fontSize="8" fontWeight="800" fill={MURO}>
          M
        </text>
        <Artefacto x={40} y={94} code="TT" sub="6.500 kcal/h" />
        <Artefacto x={150} y={84} code="CO" sub="10.000 kcal/h" />
        <Artefacto x={205} y={160} code="TB" sub="3.000 kcal/h" />
        <Artefacto x={328} y={243} code="TB" sub="2.500 · nuevo" abajo />
        <Etiqueta x={30} y={198} t="A" />
        <Etiqueta x={30} y={127} t="B" />
        <Etiqueta x={95} y={142} t="C" />
        <Etiqueta x={178} y={142} t="D" />
        <Etiqueta x={278} y={198} t="E" nuevo />
        {/* Leyenda */}
        <g transform="translate(262 28)">
          <rect width="112" height="36" rx="3" fill="#fffdf8" stroke="#ddd6c8" />
          <path d="M8 10h18" stroke={ROJO} strokeWidth="2.4" strokeDasharray="5 3" />
          <text x="31" y="12.5" fontSize="6.5" fill={MURO}>Cañería existente</text>
          <path d="M8 19h18" stroke={ROJO} strokeWidth="3.2" />
          <text x="31" y="21.5" fontSize="6.5" fill={MURO}>Cañería nueva</text>
          <rect x="8" y="25.5" width="18" height="5" fill={VERDE} />
          <text x="31" y="30.5" fontSize="6.5" fill={MURO}>Ventilación</text>
        </g>
        <text x="24" y="30" fontSize="6.5" fill="#69625a">
          Esc. 1:100 · plano de ejemplo
        </text>
      </svg>
      {pins.map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={() => onPin?.(p.id)}
          aria-label={`Foto ${p.label}`}
          style={{ left: `${p.x}%`, top: `${p.y}%` }}
          className={cn(
            'absolute grid size-7 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-2 border-white text-[11px] font-extrabold shadow-md transition-transform duration-150 hover:scale-110',
            p.tone === 'despues' ? 'bg-ok text-white' : p.tone === 'durante' ? 'bg-gas text-grafito' : 'bg-grafito text-white',
            p.active && 'scale-125 ring-4 ring-gas/60',
          )}
        >
          {p.label}
        </button>
      ))}
    </div>
  )
}
