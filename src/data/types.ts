/** Fechas como `AAAA-MM-DD`. Todo lo de la demo es ficticio. */

export type Matricula = { numero: string; categoria: 1 | 2 | 3; distribuidora: 'Ecogas' }

export type Persona = {
  id: string
  nombre: string
  tipo: 'fisica' | 'juridica'
  telefono?: string
  /** Solo los matriculados. */
  matricula?: Matricula
}

export type TipoVivienda = 'casa' | 'departamento' | 'local' | 'ph'

export type Vivienda = {
  id: string
  direccion: string
  /** Piso y departamento, si es un edificio. */
  unidad?: string
  localidad: 'Villa María' | 'Villa Nueva'
  barrio: string
  tipo: TipoVivienda
  gps: { lat: number; lng: number }
  nomenclatura?: string
  cuentaEcogas?: string
  medidor?: { numero: string; ubicacion: string }
  /** Plano de ejemplo dibujado (solo la vivienda del recorrido tiene uno). */
  plano?: 'mendoza'
  nota?: string
  pendiente?: boolean
}

export type Rol = 'propietario' | 'inquilino' | 'inmobiliaria'

/** Quién tuvo qué relación con la vivienda y desde/hasta cuándo. Vender no borra: cierra el vínculo. */
export type Vinculo = {
  id: string
  viviendaId: string
  personaId: string
  rol: Rol
  desde: string
  hasta: string | null
  evidencia?: string
}

export type TipoTrabajo = 'instalacion' | 'ampliacion' | 'rehabilitacion' | 'reparacion' | 'service' | 'artefacto' | 'terceros'

export type Respaldo = 'memoria' | 'documentos' | 'ecogas'

export type QuienHizo = { quien: 'yo' | 'otro' | 'desconocido'; nombre?: string }

export type PasoId = 'pig' | 'parcial' | 'final'
export type EstadoPaso = 'pendiente' | 'presentado' | 'observado' | 'aprobado'
export type PasoTramite = { id: PasoId; estado: EstadoPaso; numero?: string; fecha?: string; nota?: string }

export type Item = { materialId?: string; desc: string; cant: number; unidad: string }

export type Prueba = { presion: string; minutos: number; resultado: 'ok' | 'falla'; fecha: string; tramo?: string }

export type Trabajo = {
  id: string
  viviendaId: string
  tipo: TipoTrabajo
  titulo: string
  descripcion: string
  fecha: string
  fin?: string
  estado: 'en_curso' | 'terminado'
  hizo: QuienHizo
  /** Matriculado que firmó (si el trabajo pasó por Ecogas). */
  firmanteId?: string
  respaldo: Respaldo
  ambiente?: string
  tramite?: PasoTramite[]
  materiales: Item[]
  prueba?: Prueba
  presupuestoId?: string
  /** Se muestra en el perfil público (sin dirección ni nombres). */
  publico: boolean
  pendiente?: boolean
}

export type Etapa = 'antes' | 'durante' | 'despues'

export type ArteId =
  | 'medidor'
  | 'canio-viejo'
  | 'canio-nuevo'
  | 'llave'
  | 'calefactor'
  | 'rejilla'
  | 'manometro'
  | 'pared-abierta'
  | 'pared-cerrada'
  | 'termotanque'
  | 'cocina'
  | 'conducto'

export type Foto = {
  id: string
  trabajoId: string
  etapa: Etapa
  ambiente: string
  lugar: string
  pared?: string
  nota?: string
  /** Ilustración de ejemplo. Las fotos sacadas en la demo traen `src`. */
  arte?: ArteId
  src?: string
  tramo?: string
  /** Posición sobre el plano, en % (0-100). */
  pin?: { x: number; y: number }
  publica: boolean
  fecha: string
  hora: string
  pendiente?: boolean
}

export type Artefacto = {
  id: string
  viviendaId: string
  tipo: string
  marca: string
  potencia: number
  ambiente: string
  tiro?: string
  estado: 'funcionando' | 'en_instalacion' | 'retirado'
  desde: string
}

export type Ventilacion = { id: string; viviendaId: string; ambiente: string; tipo: string; medida: string }

export type ItemPresupuesto = { desc: string; cant: number; unidad: string; precio: number; tipo: 'material' | 'mano' }

export type EstadoPresupuesto = 'borrador' | 'enviado' | 'aceptado' | 'rechazado'

export type Presupuesto = {
  id: string
  numero: number
  viviendaId: string
  trabajoId?: string
  clienteId: string
  titulo: string
  fecha: string
  validezDias: number
  estado: EstadoPresupuesto
  items: ItemPresupuesto[]
}
