import { ACCESORIO_PEDIDO, AMBIENTES, CATEGORIA_PROPIA, TIPOS_TRABAJO } from '@/data/catalogo'
import { PERDIDAS } from '@/data/perdidas'
import { PRECIOS_REF, type GrupoPrecio, type PrecioRef } from '@/data/precios'
import { MATRICULA_2027, YO } from '@/data/seed'
import type { Anomalia, Calculo, Credencial, EventoCatastro, Persona, Presupuesto, Respaldo, Rol, SistemaCanio, TipoId, TipoTrabajo, Trabajo, TramoCalculo, Vinculo } from '@/data/types'
import { addDays, today } from '@/lib/dates'
import { normalize } from '@/lib/utils'
import { getState, type DemoState } from './store'

/** Las credenciales del gasista. La matrícula sale de su ficha (modo "Con matrícula"); si le sacó foto, queda la suya. */
export function credencialesDe(s: DemoState): Credencial[] {
  const m = persona(s, YO)?.matricula
  const guardada = s.credenciales.find((c) => c.id === 'cr-matricula')
  const resto = s.credenciales.filter((c) => c.id !== 'cr-matricula')
  if (!m) return resto
  const base: Credencial = { id: 'cr-matricula', tipo: 'matricula', nombre: `Matrícula de gasista de ${m.categoria}ª`, emisor: m.distribuidora, numero: `N° ${m.numero}`, vence: MATRICULA_2027.vence }
  return [{ ...base, frente: guardada?.frente, dorso: guardada?.dorso }, ...resto]
}

/** Para un trámite se presentan la matrícula, el DNI y el certificado de termofusión de la marca que se instaló. */
export function credencialSugerida(c: Credencial, t: Trabajo) {
  if (c.tipo === 'matricula' || c.tipo === 'dni') return true
  if (c.tipo !== 'termofusion' || !c.sistema) return false
  const sistema = c.sistema
  const calculos = getState().calculos.filter((x) => x.trabajoId === t.id)
  return t.materiales.some((m) => m.desc.includes(sistema)) || calculos.some((x) => x.sistema === sistema)
}

export type InfoTipo = { label: string; corto: string; tramite: boolean; propio: boolean }

/** Un tipo de fábrica o uno propio de la cuenta. Sin estado explícito, lee el actual (los componentes ya están suscriptos). */
export function infoTipo(id: string, s: DemoState = getState()): InfoTipo {
  const fab = TIPOS_TRABAJO[id as TipoTrabajo]
  if (fab) return { ...fab, propio: false }
  const p = s.tiposPropios.find((t) => t.id === id)
  return { label: p?.label ?? 'Otro', corto: p?.label ?? 'Otro', tramite: p?.tramite ?? false, propio: true }
}

/** Fábrica + propios, del más usado al menos usado por el gasista (empate: el orden de siempre). */
export function tiposPorUso(s: DemoState): TipoId[] {
  const usos = new Map<string, number>()
  const sumar = (id: string) => usos.set(id, (usos.get(id) ?? 0) + 1)
  s.trabajos.filter((t) => t.hizo.quien === 'yo').forEach((t) => sumar(t.tipo))
  s.presupuestos.forEach((p) => sumar(p.tipo))
  const todos: TipoId[] = [...(Object.keys(TIPOS_TRABAJO) as TipoTrabajo[]), ...s.tiposPropios.map((t) => t.id)]
  return todos
    .map((id, i) => ({ id, i, n: usos.get(id) ?? 0 }))
    .sort((a, b) => b.n - a.n || a.i - b.i)
    .map((x) => x.id)
}

/** Los ambientes propios de la vivienda primero, después la lista de siempre. */
export const ambientesDe = (s: DemoState, viviendaId?: string) => [...new Set([...(vivienda(s, viviendaId)?.ambientes ?? []), ...AMBIENTES])]

/** El respaldo sale de lo que se adjuntó: número de Ecogas, fotos o archivos, o nada. */
export const respaldoPor = ({ numero, adjuntos }: { numero?: string; adjuntos: number }): Respaldo => (numero?.trim() ? 'ecogas' : adjuntos > 0 ? 'documentos' : 'memoria')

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
  | { kind: 'anomalia'; fecha: string; anomalia: Anomalia }
  | { kind: 'catastro'; fecha: string; evento: EventoCatastro }

export const anomaliasDe = (s: DemoState, viviendaId: string) => s.anomalias.filter((a) => a.viviendaId === viviendaId).sort((a, b) => b.fecha.localeCompare(a.fecha))

export const anomaliaVencida = (a: Anomalia) => a.estado !== 'resuelta' && !!a.plazoDias && addDays(a.avisadoFecha ?? a.fecha, a.plazoDias) < today()

export const catastroDe = (s: DemoState, viviendaId: string) => s.catastro.filter((e) => e.origen.includes(viviendaId) || e.destino.includes(viviendaId))

/** "Subdivisión: de Catamarca 2210 salieron Catamarca 2210 y Catamarca 2216". */
export function textoCatastro(s: DemoState, e: EventoCatastro) {
  const dirs = (ids: string[]) => ids.map((id) => vivienda(s, id)?.direccion ?? '?').join(' y ')
  return e.tipo === 'subdivision' ? `Subdivisión: de ${dirs(e.origen)} salieron ${dirs(e.destino)}` : `Unificación: ${dirs(e.origen)} quedaron en un solo lote, ${dirs(e.destino)}`
}

/** Si el lote salió de dividir otro: el lote original (su historia anterior también es de este terreno). */
export function loteOriginal(s: DemoState, viviendaId: string) {
  const e = s.catastro.find((x) => x.tipo === 'subdivision' && x.destino.includes(viviendaId) && !x.origen.includes(viviendaId))
  return e && { evento: e, vivienda: vivienda(s, e.origen[0]) }
}

/** Línea de tiempo: trabajos, anomalías, catastro y cambios de dueño, inquilino o inmobiliaria, del más nuevo al más viejo. */
export function historia(s: DemoState, viviendaId: string): EventoHistoria[] {
  const ev: EventoHistoria[] = trabajosDe(s, viviendaId).map((t) => ({ kind: 'trabajo', fecha: t.fecha, trabajo: t }))
  for (const a of anomaliasDe(s, viviendaId)) ev.push({ kind: 'anomalia', fecha: a.fecha, anomalia: a })
  for (const e of catastroDe(s, viviendaId)) ev.push({ kind: 'catastro', fecha: e.fecha, evento: e })
  const vinculos = s.vinculos.filter((l) => l.viviendaId === viviendaId)
  const primero = vinculos.reduce((min, l) => (l.desde < min ? l.desde : min), '9999')
  for (const l of vinculos) {
    // El primer dueño conocido no es un "cambio": es el punto de partida.
    if (l.desde !== primero) ev.push({ kind: 'vinculo', fecha: l.desde, vinculo: l, inicio: true })
    if (l.hasta && !vinculos.some((o) => o.rol === l.rol && o.desde === l.hasta)) ev.push({ kind: 'vinculo', fecha: l.hasta, vinculo: l, inicio: false })
  }
  const orden = { anomalia: 0, trabajo: 1, catastro: 2, vinculo: 3 }
  return ev.sort((a, b) => b.fecha.localeCompare(a.fecha) || orden[a.kind] - orden[b.kind])
}

export const necesitaTramite = (t: Trabajo) => infoTipo(t.tipo).tramite

/** Colecciones que se pueden cargar sin señal y quedan "pendientes" hasta que vuelve. */
export const COLECCIONES_PENDIENTES = ['trabajos', 'fotos', 'archivos', 'viviendas', 'anomalias', 'vinculos', 'presupuestos', 'catastro', 'calculos'] as const

export const pendientes = (s: DemoState) => COLECCIONES_PENDIENTES.reduce((n, k) => n + (s[k] as { pendiente?: boolean }[]).filter((x) => x.pendiente).length, 0)

/** Metros de caño por diámetro y accesorios por tipo y diámetro: lo que va al pedido del corralón. */
export function totalesCalculo(c: Calculo) {
  const canio = new Map<string, number>()
  const acc = new Map<string, number>()
  for (const t of c.tramos) {
    if (t.largo > 0) canio.set(t.diametro, (canio.get(t.diametro) ?? 0) + t.largo)
    for (const [a, n] of Object.entries(t.accesorios)) {
      const nombre = ACCESORIO_PEDIDO[a] ?? a
      if (n > 0) acc.set(`${nombre}|${t.diametro}`, (acc.get(`${nombre}|${t.diametro}`) ?? 0) + n)
    }
  }
  const sistema = c.sistema === 'Epoxi' ? 'epoxi' : c.sistema === 'Genérico' ? 'termofusión' : c.sistema
  return {
    canios: [...canio].map(([d, m]) => ({ desc: `Caño ${sistema} ${d}`, cant: Math.round(m * 10) / 10, unidad: 'm' })),
    accesorios: [...acc].map(([k, n]) => {
      const [nombre, d] = k.split('|')
      return { desc: `${nombre} ${sistema} ${d}`, cant: n, unidad: 'u' }
    }),
  }
}

export type Aviso = { id: string; tone: 'danger' | 'warn' | 'info' | 'gas'; titulo: string; texto: string; to: string }

/** Avisos dentro de la app (sin notificaciones al celular). */
export function avisos(s: DemoState): Aviso[] {
  const out: Aviso[] = []
  const dir = (id: string) => vivienda(s, id)?.direccion ?? ''
  for (const t of s.trabajos) {
    const obs = t.tramite?.find((p) => p.estado === 'observado')
    if (obs) out.push({ id: `obs-${t.id}`, tone: 'danger', titulo: 'Trámite observado por Ecogas', texto: `${t.titulo} · ${dir(t.viviendaId)}`, to: `/app/trabajo/${t.id}` })
  }
  for (const a of s.anomalias.filter((x) => x.estado !== 'resuelta')) {
    const vencida = anomaliaVencida(a)
    out.push({
      id: `an-${a.id}`,
      tone: vencida || a.gravedad === 'principal' ? 'danger' : 'warn',
      titulo: vencida ? 'Anomalía con el plazo vencido' : 'Anomalía sin resolver',
      texto: `${a.tipo} · ${dir(a.viviendaId)}`,
      to: `/app/vivienda/${a.viviendaId}`,
    })
  }
  for (const so of s.solicitudes.filter((x) => x.estado === 'pendiente')) {
    out.push({ id: `so-${so.id}`, tone: 'info', titulo: `${persona(s, so.deId)?.nombre} te avisó algo`, texto: `${so.texto} · ${dir(so.viviendaId)}`, to: '/app/avisos' })
  }
  for (const p of s.presupuestos.filter((x) => x.estado === 'enviado' && addDays(x.fecha, 3) <= today())) {
    out.push({ id: `pr-${p.id}`, tone: 'info', titulo: 'Presupuesto sin respuesta', texto: `${p.titulo} · enviado el ${p.fecha.split('-').reverse().join('/')}`, to: `/app/presupuesto/${p.id}` })
  }
  for (const ac of s.accesos.filter((x) => x.estado === 'pendiente' && x.tipo === 'pedido')) {
    out.push({ id: `ac-${ac.id}`, tone: 'info', titulo: `${ac.nombre} pidió ver una carpeta`, texto: `${dir(ac.viviendaId)} · lo tiene que aprobar el dueño`, to: `/app/vivienda/${ac.viviendaId}?tab=personas` })
  }
  const haceUnAnio = addDays(today(), -365)
  const sinRevisar = s.viviendas.filter((v) => {
    const mios = s.trabajos.filter((t) => t.viviendaId === v.id && t.hizo.quien === 'yo')
    return mios.length > 0 && mios.every((t) => t.fecha < haceUnAnio)
  })
  if (sinRevisar.length) {
    out.push({ id: 'revision', tone: 'gas', titulo: 'Revisión anual', texto: `${sinRevisar.map((v) => v.direccion).join(', ')}: más de un año sin revisión. Mejor antes del invierno.`, to: '/app/viviendas' })
  }
  if (s.conMatricula) out.push({ id: 'matricula', tone: 'gas', titulo: 'Tu matrícula vence el 31 de marzo de 2028', texto: 'Se renueva online en la Autogestión de Ecogas.', to: '/app/perfil' })
  return out
}

const suma = (items: { cant: number; precio: number }[]) => items.reduce((sum, i) => sum + i.cant * i.precio, 0)

/** Mano de obra y materiales por separado; si el cliente compra los materiales, no suman. El descuento va sobre lo que suma. */
export function totalesPresupuesto(p: Pick<Presupuesto, 'items' | 'clienteCompraMateriales' | 'descuento'>) {
  const mano = suma(p.items.filter((i) => i.tipo === 'mano'))
  const materiales = suma(p.items.filter((i) => i.tipo === 'material'))
  const base = mano + (p.clienteCompraMateriales ? 0 : materiales)
  const descuento = !p.descuento ? 0 : p.descuento.modo === '%' ? Math.round((base * Math.min(100, p.descuento.valor)) / 100) : Math.min(base, p.descuento.valor)
  return { mano, materiales, base, descuento, total: base - descuento }
}

/** Para quién es: el cliente de la vivienda o la persona sin agendar. */
export const clienteDe = (s: DemoState, p: Presupuesto) => p.clienteSuelto?.nombre ?? persona(s, p.clienteId)?.nombre ?? 'Sin cliente'

export const lugarDe = (s: DemoState, p: Presupuesto) => {
  const v = vivienda(s, p.viviendaId)
  return v ? direccionCompleta(v) : (p.clienteSuelto?.direccion ?? 'Sin vivienda guardada')
}

/** La última revisión de cada presupuesto: las anteriores quedan para ver lo que recibió el cliente. */
export const presupuestosVigentes = (s: DemoState) => s.presupuestos.filter((p) => !p.siguienteId)

export type ItemPrecio = PrecioRef & { referencia?: number; propio: boolean }

/** La lista de precios del gasista: la de referencia con sus precios propios encima, más sus ítems. */
export function listaPrecios(s: DemoState): ItemPrecio[] {
  const ref = PRECIOS_REF.map((x) => (x.id in s.preciosPropios ? { ...x, precio: s.preciosPropios[x.id], referencia: x.precio, propio: true } : { ...x, propio: false }))
  const mios = s.itemsPropios.map((x) => ({ ...x, grupo: 'mano' as GrupoPrecio, categoria: CATEGORIA_PROPIA, fuente: 'Tuyo', url: '', propio: true }))
  return [...mios, ...ref]
}

export const precioActual = (s: DemoState, ref?: string) => (ref ? listaPrecios(s).find((x) => x.id === ref)?.precio : undefined)

/**
 * Lo que equivalen los accesorios de un tramo en metros de caño, con la tabla del manual de la marca.
 * Genérico usa el mayor de Sigas y Fusiogas; epoxi no tiene tabla todavía. `sinDato`: accesorios que el manual no trae.
 */
export function equivalenteTramo(sistema: SistemaCanio, t: TramoCalculo) {
  if (sistema === 'Epoxi') return null
  const tablas = sistema === 'Genérico' ? [PERDIDAS.Sigas, PERDIDAS.Fusiogas] : [PERDIDAS[sistema]]
  let metros = 0
  const sinDato: string[] = []
  for (const [acc, n] of Object.entries(t.accesorios)) {
    if (!n) continue
    const valores = tablas.map((tb) => tb.equivalentes[acc]?.[t.diametro]).filter((v): v is number => typeof v === 'number')
    if (valores.length) metros += Math.max(...valores) * n
    else sinDato.push(acc)
  }
  return { metros: Math.round(metros * 100) / 100, sinDato }
}

/** Busca por dirección, barrio o cualquier persona que haya tenido algo que ver con la vivienda. */
export function buscarViviendas(s: DemoState, q: string) {
  const n = normalize(q.trim())
  if (!n) return s.viviendas
  return s.viviendas.filter((v) => {
    const nombres = vinculosDe(s.vinculos, v.id).map((l) => persona(s, l.personaId)?.nombre ?? '')
    return normalize([v.direccion, v.unidad, v.localidad, v.barrio, ...nombres].join(' ')).includes(n)
  })
}

/** Por calle y número, como en una guía ("Mendoza 980" antes que "Mendoza 1450"). */
export const ordenarViviendas = <T extends { direccion: string; unidad?: string }>(lista: T[]) =>
  [...lista].sort((a, b) => a.direccion.localeCompare(b.direccion, 'es', { numeric: true }) || (a.unidad ?? '').localeCompare(b.unidad ?? '', 'es', { numeric: true }))

export const direccionCompleta = (v: { direccion: string; unidad?: string; localidad: string }) => `${v.direccion}${v.unidad ? `, ${v.unidad}` : ''}, ${v.localidad}`
