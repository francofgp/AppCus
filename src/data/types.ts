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
  pendiente?: boolean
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
  | 'chapa'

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
  /** Hay foto de la chapa (marca, modelo, matrícula de aprobación). */
  chapa?: boolean
  modelo?: string
}

export type Ventilacion = { id: string; viviendaId: string; ambiente: string; tipo: string; medida: string }

/** NAG-226: principal = riesgo inmediato; secundaria = con plazo; informativa = no cumple la norma actual, sin riesgo. */
export type Gravedad = 'principal' | 'secundaria' | 'informativa'
export type EstadoAnomalia = 'detectada' | 'avisada' | 'resuelta'

export type Anomalia = {
  id: string
  viviendaId: string
  trabajoId?: string
  fecha: string
  tipo: string
  gravedad: Gravedad
  ambiente: string
  descripcion: string
  accion: string
  estado: EstadoAnomalia
  avisadoA?: string
  avisadoFecha?: string
  plazoDias?: number
  resueltaFecha?: string
  pendiente?: boolean
}

/** Un lote que se dividió en varios, o varios que se unieron en uno. */
export type EventoCatastro = {
  id: string
  tipo: 'subdivision' | 'unificacion'
  fecha: string
  origen: string[]
  destino: string[]
  nota?: string
  pendiente?: boolean
}

/** Quién más puede ver la carpeta de una vivienda (adelanto: la regla real se decide después). */
export type Acceso = {
  id: string
  viviendaId: string
  nombre: string
  personaId?: string
  rol: 'propietario' | 'inmobiliaria' | 'gasista'
  tipo: 'invitacion' | 'pedido' | 'traspaso'
  estado: 'pendiente' | 'aprobado' | 'rechazado'
  fecha: string
}

/** Lo que el propietario o la inmobiliaria le avisan al gasista desde su página. */
export type Solicitud = {
  id: string
  viviendaId: string
  deId: string
  tipo: 'venta' | 'inquilino' | 'nota' | 'contacto'
  texto: string
  /** Para "vendí" o "inquilino nuevo": quién y desde cuándo. */
  nombre?: string
  desde?: string
  fecha: string
  estado: 'pendiente' | 'confirmada'
}

export type SistemaCanio = 'Epoxi' | 'Sigas' | 'Fusiogas' | 'Termofusión 3'

export type TramoCalculo = { letra: string; largo: number; diametro: string; accesorios: Record<string, number> }

export type Calculo = { id: string; titulo: string; trabajoId?: string; sistema: SistemaCanio; tramos: TramoCalculo[]; fecha: string; pendiente?: boolean }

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
  pendiente?: boolean
}
