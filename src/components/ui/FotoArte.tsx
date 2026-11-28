import type { ReactNode } from 'react'
import type { ArteId, Etapa, Foto } from '@/data/types'
import { cn } from '@/lib/utils'

/**
 * Las fotos de ejemplo son ilustraciones: así no hay fotos de casas reales en la demo.
 * Las que se sacan en la demo con la cámara se muestran tal cual.
 */
const PARED = '#e9e1d2'
const PARED_SOMBRA = '#d9cfbd'
const GAS = '#f2b705'
const GAS_OSC = '#c79400'
const METAL = '#9aa0a6'
const METAL_OSC = '#5f656b'
const TINTA = '#2c2925'

function Llama({ x, y, azul }: { x: number; y: number; azul: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0c-6-6-4-12 0-18 4 6 6 12 0 18Z" fill={azul ? '#3b82f6' : '#f59e0b'} />
      <path d="M0 0c-3-3-2-7 0-10 2 3 3 7 0 10Z" fill={azul ? '#bfdbfe' : '#fde68a'} />
    </g>
  )
}

const ESCENAS: Record<ArteId, (etapa: Etapa) => ReactNode> = {
  medidor: () => (
    <>
      <rect x="0" y="92" width="160" height="28" fill="#b9ad98" />
      <rect x="44" y="18" width="72" height="80" rx="3" fill="#cfd3d6" stroke={METAL_OSC} strokeWidth="2" />
      <rect x="50" y="24" width="60" height="68" rx="2" fill="#f4f4f2" />
      <rect x="60" y="34" width="40" height="30" rx="3" fill={METAL} />
      <rect x="66" y="40" width="28" height="9" rx="1" fill="#1f2937" />
      {[69, 74, 79, 84, 89].map((x) => (
        <rect key={x} x={x} y="42" width="3" height="5" rx="0.5" fill="#e5e7eb" />
      ))}
      <circle cx="80" cy="57" r="3" fill={METAL_OSC} />
      <path d="M70 64v14h-14" fill="none" stroke={GAS} strokeWidth="5" strokeLinecap="round" />
      <path d="M90 64v14h30v40" fill="none" stroke={GAS} strokeWidth="5" strokeLinecap="round" />
      <rect x="112" y="74" width="12" height="7" rx="1.5" fill="#dc2626" />
    </>
  ),
  'canio-viejo': () => (
    <>
      <path d="M0 60h70v-46" fill="none" stroke={GAS_OSC} strokeWidth="9" strokeLinecap="round" />
      <path d="M70 60h90" fill="none" stroke={GAS_OSC} strokeWidth="9" />
      <rect x="62" y="52" width="16" height="16" rx="2" fill="#a16207" />
      <circle cx="30" cy="58" r="2.5" fill="#7c2d12" opacity="0.7" />
      <circle cx="112" cy="62" r="3" fill="#7c2d12" opacity="0.6" />
      <circle cx="70" cy="34" r="2" fill="#7c2d12" opacity="0.6" />
      <path d="M98 50l-6 22M120 48l4 24" stroke={PARED_SOMBRA} strokeWidth="2" />
    </>
  ),
  'canio-nuevo': () => (
    <>
      <rect x="0" y="48" width="160" height="26" fill={PARED_SOMBRA} />
      <path d="M0 61h160" stroke={GAS} strokeWidth="9" />
      <path d="M0 58.5h160M0 63.5h160" stroke={TINTA} strokeWidth="0.8" opacity="0.5" />
      <rect x="56" y="54" width="14" height="14" rx="3" fill={GAS} stroke={GAS_OSC} />
      <rect x="104" y="54" width="14" height="14" rx="3" fill={GAS} stroke={GAS_OSC} />
      <path d="M40 54v14M88 54v14M136 54v14" stroke={METAL_OSC} strokeWidth="2" />
    </>
  ),
  llave: (etapa) => (
    <>
      <path d="M0 64h160" stroke={etapa === 'antes' ? GAS_OSC : GAS} strokeWidth="9" />
      <rect x="64" y="52" width="32" height="24" rx="4" fill={etapa === 'antes' ? '#8b6b2e' : '#d4a72c'} />
      <rect x="78" y="30" width="5" height="24" fill={METAL_OSC} />
      <rect x={etapa === 'antes' ? 60 : 66} y="24" width="40" height="9" rx="4.5" fill={etapa === 'antes' ? '#9a3412' : GAS} transform={etapa === 'antes' ? 'rotate(-18 80 28)' : undefined} />
      {etapa === 'antes' && <circle cx="96" cy="72" r="3" fill="#7c2d12" opacity="0.7" />}
    </>
  ),
  calefactor: (etapa) => (
    <>
      <rect x="38" y="20" width="84" height="82" rx="6" fill="#f8f8f6" stroke="#c9c4ba" strokeWidth="2" />
      <rect x="50" y="34" width="60" height="40" rx="3" fill="#1f1d1a" />
      {etapa === 'antes' ? (
        <>
          <Llama x={66} y={70} azul={false} />
          <Llama x={80} y={70} azul={false} />
          <Llama x={94} y={70} azul={false} />
          <ellipse cx="80" cy="24" rx="30" ry="6" fill="#3f3a33" opacity="0.35" />
        </>
      ) : (
        <>
          <Llama x={66} y={70} azul />
          <Llama x={80} y={70} azul />
          <Llama x={94} y={70} azul />
        </>
      )}
      <circle cx="104" cy="88" r="5" fill={METAL} />
      <rect x="50" y="84" width="34" height="6" rx="3" fill="#e2ddd2" />
    </>
  ),
  rejilla: () => (
    <>
      <rect x="52" y="30" width="56" height="56" rx="3" fill="#f4f4f2" stroke={METAL_OSC} strokeWidth="2" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x="58" y={37 + i * 8} width="44" height="4" rx="2" fill={METAL} />
      ))}
    </>
  ),
  manometro: () => (
    <>
      <path d="M0 92h70" stroke={GAS} strokeWidth="8" />
      <rect x="66" y="74" width="12" height="20" fill={METAL_OSC} />
      <circle cx="72" cy="48" r="32" fill="#f8f8f6" stroke={METAL_OSC} strokeWidth="5" />
      <path d="M50 62a26 26 0 1 1 44 0" fill="none" stroke="#d6d3cc" strokeWidth="4" />
      <path d="M50 62a26 26 0 0 1 4-30" fill="none" stroke="#2f7a4f" strokeWidth="4" />
      <path d="M72 48L58 38" stroke="#b23a2e" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="72" cy="48" r="3.5" fill={TINTA} />
      <rect x="64" y="66" width="16" height="3" rx="1.5" fill={TINTA} opacity="0.6" />
      <rect x="112" y="30" width="34" height="18" rx="3" fill={TINTA} />
      {[116, 123, 133, 140].map((x) => (
        <rect key={x} x={x} y="35" width="4" height="8" rx="0.8" fill={GAS} />
      ))}
      <circle cx="129" cy="37" r="0.9" fill={GAS} />
      <circle cx="129" cy="41" r="0.9" fill={GAS} />
    </>
  ),
  'pared-abierta': () => (
    <>
      <rect x="0" y="50" width="160" height="22" fill="#b5a68e" />
      <path d="M0 61h160" stroke={GAS} strokeWidth="7" />
      <path d="M0 50h160M0 72h160" stroke="#8f8068" strokeWidth="1.5" strokeDasharray="3 3" />
      <circle cx="40" cy="44" r="2" fill="#8f8068" />
      <circle cx="120" cy="80" r="2.5" fill="#8f8068" />
    </>
  ),
  'pared-cerrada': () => (
    <>
      <rect x="0" y="100" width="160" height="20" fill="#cbbfa9" />
      <rect x="56" y="34" width="48" height="40" fill="none" stroke="#6b6253" strokeWidth="1.5" strokeDasharray="4 3" />
      <path d="M72 46l16 16M88 46L72 62" stroke="#6b6253" strokeWidth="1.5" />
      <text x="80" y="86" textAnchor="middle" fontSize="8" fontWeight="700" fill="#6b6253">TB 2500</text>
      <path d="M20 66h30" stroke="#6b6253" strokeWidth="1.2" />
      <text x="35" y="62" textAnchor="middle" fontSize="6" fill="#6b6253">1,40 m</text>
    </>
  ),
  termotanque: () => (
    <>
      <rect x="54" y="18" width="52" height="90" rx="20" fill="#f8f8f6" stroke="#c9c4ba" strokeWidth="2" />
      <rect x="74" y="0" width="12" height="20" fill={METAL} />
      <rect x="66" y="86" width="28" height="12" rx="2" fill="#1f1d1a" />
      <Llama x={80} y={96} azul />
      <path d="M40 108h20" stroke={GAS} strokeWidth="5" />
    </>
  ),
  cocina: () => (
    <>
      <rect x="30" y="38" width="100" height="72" rx="4" fill="#f4f4f2" stroke="#c9c4ba" strokeWidth="2" />
      <rect x="30" y="30" width="100" height="10" rx="2" fill="#d9d6cf" />
      <rect x="42" y="56" width="76" height="40" rx="3" fill="#1f1d1a" opacity="0.85" />
      {[46, 62, 98, 114].map((x) => (
        <circle key={x} cx={x} cy="46" r="3" fill={METAL_OSC} />
      ))}
      <path d="M130 100h30" stroke={GAS} strokeWidth="5" />
    </>
  ),
  chapa: () => (
    <>
      <rect x="0" y="0" width="160" height="120" fill="#d8d3c8" />
      <rect x="26" y="18" width="108" height="84" rx="5" fill="#c9cdd1" stroke={METAL_OSC} strokeWidth="2" />
      <circle cx="34" cy="26" r="2.5" fill={METAL_OSC} />
      <circle cx="126" cy="26" r="2.5" fill={METAL_OSC} />
      <circle cx="34" cy="94" r="2.5" fill={METAL_OSC} />
      <circle cx="126" cy="94" r="2.5" fill={METAL_OSC} />
      <rect x="40" y="28" width="52" height="7" rx="1.5" fill={TINTA} />
      {[44, 54, 64, 74, 84].map((y, i) => (
        <rect key={y} x="40" y={y} width={i % 2 ? 62 : 80} height="4" rx="1" fill={METAL_OSC} opacity="0.75" />
      ))}
      <rect x="100" y="28" width="26" height="14" rx="2" fill={GAS} />
    </>
  ),
  conducto: () => (
    <>
      <rect x="0" y="0" width="160" height="16" fill={PARED_SOMBRA} />
      <rect x="70" y="0" width="20" height="74" fill={METAL} />
      <rect x="68" y="20" width="24" height="5" fill={METAL_OSC} />
      <rect x="68" y="52" width="24" height="5" fill={METAL_OSC} />
      <rect x="56" y="74" width="48" height="40" rx="10" fill="#f8f8f6" stroke="#c9c4ba" strokeWidth="2" />
    </>
  ),
}

/** `decorativa`: va dentro de un botón que ya tiene nombre, así no se lee dos veces. */
export function FotoArte({ foto, className, etiqueta, decorativa }: { foto: Pick<Foto, 'arte' | 'src' | 'etapa' | 'ambiente'>; className?: string; etiqueta?: boolean; decorativa?: boolean }) {
  if (foto.src) return <img src={foto.src} alt={decorativa ? '' : `Foto: ${foto.ambiente}`} className={cn('size-full object-cover', className)} />
  const arte = foto.arte ?? 'pared-cerrada'
  const a11y = decorativa ? { 'aria-hidden': true } : { role: 'img', 'aria-label': `Foto de ejemplo: ${foto.ambiente}` }
  return (
    <div className={cn('relative size-full overflow-hidden', className)}>
      <svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" className="size-full" {...a11y}>
        <rect width="160" height="120" fill={PARED} />
        {ESCENAS[arte](foto.etapa)}
        {foto.etapa === 'antes' && <rect width="160" height="120" fill="#3f3424" opacity="0.08" />}
      </svg>
      {etiqueta && <span className="absolute bottom-2 left-2 rounded-md bg-grafito/70 px-1.5 py-0.5 text-[10px] font-bold text-white">Foto de ejemplo</span>}
    </div>
  )
}
