import { TIPOS_TRABAJO } from '@/data/catalogo'
import type { Persona, Rol, Trabajo, Vinculo } from '@/data/types'
import { normalize } from '@/lib/utils'
import type { DemoState } from './store'

export const persona = (s: DemoState, id?: string): Persona | undefined => (id ? s.personas.find((p) => p.id === id) : undefined)

export const vivienda = (s: DemoState, id?: string) => s.viviendas.find((v) => v.id === id)

export const trabajosDe = (s: DemoState, viviendaId: string) =>
  s.trabajos.filter((t) => t.viviendaId === viviendaId).sort((a, b) => b.fecha.localeCompare(a.fecha))

export const fotosDe = (s: DemoState, trabajoId: string) => s.fotos.filter((f) => f.trabajoId === trabajoId)

export const fotosDeVivienda = (s: DemoState, viviendaId: string) => {
  const ids = new Set(s.trabajos.filter((t) => t.viviendaId === viviendaId).map((t) => t.id))
  return s.fotos.filter((f) => ids.has(f.trabajoId))
}

/** Vínculos vigentes en una fecha: es la "foto" de quién era quién cuando se hizo un trabajo. */
export const vinculosEn = (vinculos: Vinculo[], viviendaId: string, fecha: string) =>
  vinculos.filter((l) => l.viviendaId === viviendaId && l.desde <= fecha && (l.hasta === null || l.hasta > fecha))

export const vinculosActuales = (vinculos: Vinculo[], viviendaId: string) => vinculos.filter((l) => l.viviendaId === viviendaId && l.hasta === null)

export const vinculosDe = (vinculos: Vinculo[], viviendaId: string) =>
  vinculos.filter((l) => l.viviendaId === viviendaId).sort((a, b) => b.desde.localeCompare(a.desde))

export const conRol = (vinculos: Vinculo[], rol: Rol) => vinculos.filter((l) => l.rol === rol)

/**
 * El legajo de Ecogas: los CTT finales aprobados (quién firmó y para qué dueño), del más nuevo al más viejo,
 * más el trámite en curso. Es lo que sigue con esos nombres aunque la casa se venda.
 */
export function legajo(s: DemoState, viviendaId: string) {
  const trabajos = trabajosDe(s, viviendaId)
  const aprobados = trabajos.flatMap((t) => {
    const paso = t.tramite?.find((p) => p.id === 'final' && p.estado === 'aprobado' && p.numero)
    if (!paso || !t.firmanteId) return []
    const dueno = conRol(vinculosEn(s.vinculos, viviendaId, paso.fecha ?? t.fecha), 'propietario')[0]
    return [{ trabajo: t, paso, firmante: persona(s, t.firmanteId), duenoEntonces: persona(s, dueno?.personaId) }]
  })
  const enCurso = trabajos.find((t) => t.estado === 'en_curso' && t.tramite?.length)
  const enTramite = enCurso && { trabajo: enCurso, firmante: persona(s, enCurso.firmanteId), paso: [...enCurso.tramite!].reverse().find((p) => p.numero) }
  return { aprobados, enTramite }
}

export type EventoHistoria =
  | { kind: 'trabajo'; fecha: string; trabajo: Trabajo }
  | { kind: 'vinculo'; fecha: string; vinculo: Vinculo; inicio: boolean }

/** Línea de tiempo: trabajos y cambios de dueño, inquilino o inmobiliaria, del más nuevo al más viejo. */
export function historia(s: DemoState, viviendaId: string): EventoHistoria[] {
  const ev: EventoHistoria[] = trabajosDe(s, viviendaId).map((t) => ({ kind: 'trabajo', fecha: t.fecha, trabajo: t }))
  const vinculos = s.vinculos.filter((l) => l.viviendaId === viviendaId)
  const primero = vinculos.reduce((min, l) => (l.desde < min ? l.desde : min), '9999')
  for (const l of vinculos) {
    // El primer dueño conocido no es un "cambio": es el punto de partida.
    if (l.desde !== primero) ev.push({ kind: 'vinculo', fecha: l.desde, vinculo: l, inicio: true })
    if (l.hasta && !vinculos.some((o) => o.rol === l.rol && o.desde === l.hasta)) ev.push({ kind: 'vinculo', fecha: l.hasta, vinculo: l, inicio: false })
  }
  return ev.sort((a, b) => b.fecha.localeCompare(a.fecha) || (a.kind === 'trabajo' ? -1 : 1))
}

export const necesitaTramite = (t: Trabajo) => TIPOS_TRABAJO[t.tipo].tramite

export const pendientes = (s: DemoState) =>
  s.trabajos.filter((t) => t.pendiente).length + s.fotos.filter((f) => f.pendiente).length + s.viviendas.filter((v) => v.pendiente).length

export const totalPresupuesto = (items: { cant: number; precio: number }[]) => items.reduce((sum, i) => sum + i.cant * i.precio, 0)

/** Busca por dirección, barrio o cualquier persona que haya tenido algo que ver con la vivienda. */
export function buscarViviendas(s: DemoState, q: string) {
  const n = normalize(q.trim())
  if (!n) return s.viviendas
  return s.viviendas.filter((v) => {
    const nombres = vinculosDe(s.vinculos, v.id).map((l) => persona(s, l.personaId)?.nombre ?? '')
    return normalize([v.direccion, v.unidad, v.localidad, v.barrio, ...nombres].join(' ')).includes(n)
  })
}

export const direccionCompleta = (v: { direccion: string; unidad?: string; localidad: string }) => `${v.direccion}${v.unidad ? `, ${v.unidad}` : ''}, ${v.localidad}`
