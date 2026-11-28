/** Tramos del plano de ejemplo de Mendoza 1450. El centro va en % del plano (viewBox 400 × 280). */
export const TRAMOS = ['A', 'B', 'C', 'D', 'E'] as const
export type Tramo = (typeof TRAMOS)[number]

export const TRAMO_INFO: Record<Tramo, { texto: string; centro: { x: number; y: number }; nuevo?: boolean }> = {
  A: { texto: 'Medidor → garaje (existente)', centro: { x: 10, y: 71 } },
  B: { texto: 'Hasta el termotanque del lavadero (existente)', centro: { x: 10, y: 44 } },
  C: { texto: 'Hasta la cocina (existente)', centro: { x: 25, y: 53 } },
  D: { texto: 'Hasta el calefactor del living (existente)', centro: { x: 44, y: 53 } },
  E: { texto: 'Nuevo: hasta el calefactor del dormitorio 1', centro: { x: 67, y: 71 }, nuevo: true },
}

/** Lo que tiene que mostrar el parcial de la ampliación del plano de ejemplo: arranque en el medidor, la te y el tramo nuevo. */
export const REQUERIDOS_PARCIAL: Tramo[] = ['A', 'D', 'E']
