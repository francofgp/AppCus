import type { EstadoAnomalia, EstadoPaso, EstadoPresupuesto, Etapa, Gravedad, PasoId, Respaldo, Rol, SistemaCanio, TipoCredencial, TipoTrabajo, TipoVivienda } from './types'
import type { GrupoPrecio } from './precios'
import { PERDIDAS } from './perdidas'

export const TIPOS_ANOMALIA = ['Pérdida', 'Ventilación', 'Conducto', 'Llama amarilla o tiznado', 'Artefacto mal ubicado', 'Modificación de terceros', 'Otra']

export const GRAVEDADES: Record<Gravedad, { label: string; texto: string }> = {
  principal: { label: 'Principal', texto: 'Riesgo inmediato: se elimina en el acto (clausura, precinto o corte).' },
  secundaria: { label: 'Secundaria', texto: 'Sin riesgo inmediato: se regulariza en un plazo.' },
  informativa: { label: 'Informativa', texto: 'No cumple la norma actual, pero no es peligrosa.' },
}

export const ACCIONES_ANOMALIA = ['Clausuré el artefacto', 'Precinté la conexión', 'Pedí el corte a Ecogas', 'Solo aviso']

export const ESTADOS_ANOMALIA: Record<EstadoAnomalia, string> = { detectada: 'Detectada', avisada: 'Avisada al cliente', resuelta: 'Resuelta' }

/**
 * Diámetros por sistema: los de cada manual (Sigas hasta 110 mm, Fusiogas hasta 63). Genérico usa los de Fusiogas, que
 * tienen las dos marcas. `usuales`: los que se ven primero; el resto va en "más diámetros".
 */
export const SISTEMAS: Record<SistemaCanio, { diametros: string[]; usuales: string[]; texto: string }> = {
  Sigas: { diametros: PERDIDAS.Sigas.diametros, usuales: ['20 mm', '25 mm', '32 mm'], texto: 'Termofusión Sigas (Grupo Dema)' },
  Fusiogas: { diametros: PERDIDAS.Fusiogas.diametros, usuales: ['20 mm', '25 mm', '32 mm'], texto: 'Termofusión Fusiogas (Industrias Saladillo)' },
  Genérico: { diametros: PERDIDAS.Fusiogas.diametros, usuales: ['20 mm', '25 mm', '32 mm'], texto: 'Termofusión de otra marca' },
  Epoxi: { diametros: ['1/2"', '3/4"', '1"', '1 1/4"', '1 1/2"', '2"'], usuales: ['1/2"', '3/4"', '1"'], texto: 'Caño epoxi con accesorios roscados' },
}

export const SISTEMAS_PRESUPUESTO = ['Sigas', 'Fusiogas', 'Genérico'] as const

/** La te se separa en derivación y paso directo porque los manuales le dan pérdidas muy distintas; en el pedido suman como "Te". */
export const ACCESORIOS = ['Codo 90°', 'Codo 45°', 'Te (derivación)', 'Te (paso)', 'Cupla', 'Unión', 'Llave de paso', 'Transición a rosca']
export const ACCESORIO_PEDIDO: Record<string, string> = { 'Te (derivación)': 'Te', 'Te (paso)': 'Te' }

export const TIPOS_TRABAJO: Record<TipoTrabajo, { label: string; corto: string; tramite: boolean }> = {
  instalacion: { label: 'Instalación nueva', corto: 'Instalación', tramite: true },
  ampliacion: { label: 'Ampliación o modificación', corto: 'Ampliación', tramite: true },
  rehabilitacion: { label: 'Rehabilitación', corto: 'Rehabilitación', tramite: true },
  reparacion: { label: 'Reparación', corto: 'Reparación', tramite: false },
  service: { label: 'Service', corto: 'Service', tramite: false },
  artefacto: { label: 'Conexión o cambio de artefacto', corto: 'Artefacto', tramite: false },
}

/** Chips visibles de "Qué se hizo" (fábrica + propios, por uso); el resto, en "Otro…". */
export const MAX_TIPOS_VISIBLES = 8

/** Rubros: por ahora solo gas; el resto queda planeado. */
export const RUBROS_PROXIMOS = ['Electricidad', 'Agua', 'Cloacas']

export const TIPOS_VIVIENDA: Record<TipoVivienda, string> = {
  casa: 'Casa',
  departamento: 'Departamento',
  local: 'Local',
  ph: 'PH',
}

export const ROLES: Record<Rol, string> = {
  propietario: 'Propietario',
  inquilino: 'Inquilino',
  inmobiliaria: 'Inmobiliaria',
}

export const RESPALDOS: Record<Respaldo, { label: string; texto: string }> = {
  memoria: { label: 'De memoria', texto: 'Sin papeles ni fotos: lo que se recuerda.' },
  documentos: { label: 'Con fotos o plano', texto: 'Hay fotos, plano o factura que lo respaldan.' },
  ecogas: { label: 'Con número de Ecogas', texto: 'Tiene el número del trámite aprobado (CTT o PIG). Cualquiera lo puede verificar.' },
}

export const ETAPAS: Record<Etapa, string> = { antes: 'Antes', durante: 'Durante', despues: 'Después' }

export const PASOS: Record<PasoId, { label: string; corto: string; texto: string; formulario: string }> = {
  pig: {
    label: 'Proyecto (PIG) con plano',
    corto: 'PIG',
    texto: 'Antes de empezar la obra: el proyecto con el plano, firmado por el cliente y el matriculado.',
    formulario: 'F-0160',
  },
  parcial: {
    label: 'Parcial por fotos',
    corto: 'Parcial',
    texto: 'Con la cañería descubierta: fotos desde el medidor hacia los artefactos, cada tramo marcado en el plano.',
    formulario: 'F-0168 (parcial)',
  },
  final: {
    label: 'Final (CTT)',
    corto: 'Final',
    texto: 'Con los artefactos instalados y la prueba de hermeticidad. Con el número aprobado, el cliente pide el alta.',
    formulario: 'F-0168 (final)',
  },
}

export const ESTADOS_PASO: Record<EstadoPaso, string> = {
  pendiente: 'Pendiente',
  presentado: 'Presentado',
  observado: 'Observado',
  aprobado: 'Aprobado',
}

export const ESTADOS_PRESUPUESTO: Record<EstadoPresupuesto, string> = {
  borrador: 'Borrador',
  enviado: 'Enviado',
  aceptado: 'Aceptado',
  rechazado: 'Rechazado',
}

export const AMBIENTES = ['Cocina', 'Living', 'Comedor', 'Dormitorio 1', 'Dormitorio 2', 'Baño', 'Lavadero', 'Garaje', 'Patio', 'Fachada', 'Techo', 'Pasillo']

export const LUGARES = ['Pared', 'Piso', 'Techo', 'Bajo mesada', 'Nicho', 'Exterior']

export const PAREDES_PUERTA = ['Frente', 'Fondo', 'Izquierda', 'Derecha']
export const PAREDES_CARDINAL = ['Norte', 'Sur', 'Este', 'Oeste']

/** "Cocina · pared · izquierda mirando desde la puerta · detrás de la cocina" */
export function ubicacionFoto(f: { ambiente: string; lugar: string; pared?: string; nota?: string }) {
  const pared = f.pared ? (PAREDES_CARDINAL.includes(f.pared) ? `${f.pared.toLowerCase()}` : `${f.pared.toLowerCase()} mirando desde la puerta`) : undefined
  return [f.ambiente, f.lugar.toLowerCase(), pared, f.nota].filter(Boolean).join(' · ')
}

export type Material = { id: string; desc: string; unidad: string; precio: number; sistema: 'Epoxi' | 'Sigas' | 'Fusiogas' | 'General' }

/** Precios de ejemplo, redondos, sin fuente: los reemplaza la lista de Cuscus. */
export const MATERIALES: Material[] = [
  { id: 'sigas-20', desc: 'Caño Sigas 20 mm', unidad: 'm', precio: 6800, sistema: 'Sigas' },
  { id: 'sigas-25', desc: 'Caño Sigas 25 mm', unidad: 'm', precio: 9400, sistema: 'Sigas' },
  { id: 'sigas-codo-20', desc: 'Codo 90° Sigas 20 mm', unidad: 'u', precio: 2900, sistema: 'Sigas' },
  { id: 'sigas-te-20', desc: 'Te Sigas 20 mm', unidad: 'u', precio: 3600, sistema: 'Sigas' },
  { id: 'sigas-cupla-20', desc: 'Cupla Sigas 20 mm', unidad: 'u', precio: 2100, sistema: 'Sigas' },
  { id: 'sigas-trans-20', desc: 'Transición Sigas 20 mm × 1/2" rosca hembra', unidad: 'u', precio: 8900, sistema: 'Sigas' },
  { id: 'fusio-20', desc: 'Caño Fusiogas 20 mm', unidad: 'm', precio: 6500, sistema: 'Fusiogas' },
  { id: 'epoxi-12', desc: 'Caño epoxi 1/2"', unidad: 'm', precio: 11200, sistema: 'Epoxi' },
  { id: 'epoxi-34', desc: 'Caño epoxi 3/4"', unidad: 'm', precio: 15800, sistema: 'Epoxi' },
  { id: 'epoxi-codo-12', desc: 'Codo epoxi 1/2"', unidad: 'u', precio: 4200, sistema: 'Epoxi' },
  { id: 'llave-12', desc: 'Llave de paso para gas 1/2"', unidad: 'u', precio: 14500, sistema: 'General' },
  { id: 'flexible-12', desc: 'Conector flexible para gas 1/2"', unidad: 'u', precio: 12800, sistema: 'General' },
  { id: 'rejilla-15', desc: 'Rejilla de ventilación 15 × 15', unidad: 'u', precio: 5200, sistema: 'General' },
  { id: 'sellador', desc: 'Sellador para roscas de gas', unidad: 'u', precio: 7400, sistema: 'General' },
  { id: 'grampa-20', desc: 'Grampa para caño 20 mm', unidad: 'u', precio: 450, sistema: 'General' },
  { id: 'termocupla', desc: 'Termocupla universal', unidad: 'u', precio: 9800, sistema: 'General' },
]

export const materialPorId = (id?: string) => MATERIALES.find((m) => m.id === id)

export const GRUPOS_PRECIO: Record<GrupoPrecio, string> = {
  mano: 'Mano de obra',
  Sigas: 'Sigas',
  Fusiogas: 'Fusiogas',
  Genérico: 'Genérico',
  artefactos: 'Artefactos e insumos',
}

export const CATEGORIA_PROPIA = 'Tus ítems'

export const TIPOS_CREDENCIAL: Record<TipoCredencial, { label: string; texto: string }> = {
  matricula: { label: 'Matrícula', texto: 'La de Ecogas, con categoría y vencimiento.' },
  termofusion: { label: 'Certificado de termofusión', texto: 'La tarjeta del curso de cada marca (Sigas, Fusiogas). Se presenta con el DNI y la matrícula.' },
  titulo: { label: 'Título o curso', texto: 'Técnico, ingeniero, el curso de gasista.' },
  dni: { label: 'DNI', texto: 'Opcional. Es un dato sensible: guardalo solo si lo vas a presentar.' },
  otro: { label: 'Otro', texto: 'Cualquier otro papel que te pidan.' },
}
