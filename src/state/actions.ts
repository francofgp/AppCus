import type { Acceso, Anomalia, Archivo, Calculo, Credencial, EstadoPaso, EstadoPresupuesto, Foto, ItemPresupuesto, Item, ItemPropio, PasoId, Presupuesto, Prueba, Rol, Solicitud, TipoPropio, Trabajo, Vivienda } from '@/data/types'
import { SISTEMAS } from '@/data/catalogo'
import { PRECIOS_REF, type GrupoPrecio } from '@/data/precios'
import { MATRICULA_2027, YO } from '@/data/seed'
import { today } from '@/lib/dates'
import { uid } from '@/lib/utils'
import { getState, initialState, setState, type RolDemo } from './store'
import { COLECCIONES_PENDIENTES, pendientes, precioActual, totalesCalculo } from './selectors'

/** Los avisos (toasts) se muestran en la pantalla que esté abierta. */
export const toast = (text: string, tone: 'ok' | 'info' = 'info') => window.dispatchEvent(new CustomEvent('bitacora:toast', { detail: { text, tone } }))

const offline = () => getState().offline

export function resetDemo() {
  const { entered, rol } = getState()
  setState(() => ({ ...initialState(), entered, rol }))
  toast('La demo volvió al principio', 'ok')
}

export const entrar = (rol: RolDemo) => setState((s) => ({ ...s, entered: true, rol }))
export const salir = () => setState((s) => ({ ...s, entered: false }))

let syncTimer: ReturnType<typeof setTimeout> | undefined

/** Al volver la señal, lo pendiente "sube" en un segundo y medio. */
export function setOffline(value: boolean) {
  setState((s) => ({ ...s, offline: value }))
  if (value) {
    clearTimeout(syncTimer)
    setState((s) => ({ ...s, syncing: false }))
    return
  }
  const n = pendientes(getState())
  if (!n) return
  setState((st) => ({ ...st, syncing: true }))
  syncTimer = setTimeout(() => {
    setState((st) => {
      const next = { ...st, syncing: false } as Record<string, unknown> & typeof st
      for (const k of COLECCIONES_PENDIENTES) next[k] = (st[k] as { pendiente?: boolean }[]).map((x) => (x.pendiente ? { ...x, pendiente: false } : x)) as never
      return next
    })
    toast(n === 1 ? 'Volvió la señal: se subió 1 cambio' : `Volvió la señal: se subieron ${n} cambios`, 'ok')
  }, 1500)
}

export function crearVivienda(data: Omit<Vivienda, 'id' | 'pendiente'>) {
  const id = uid('v')
  setState((s) => ({ ...s, viviendas: [{ ...data, id, pendiente: offline() }, ...s.viviendas] }))
  return id
}

export function crearPersona(nombre: string, tipo: 'fisica' | 'juridica' = 'fisica') {
  const id = uid('p')
  setState((s) => ({ ...s, personas: [...s.personas, { id, nombre, tipo }] }))
  return id
}

/** Registra un cambio de dueño, inquilino o inmobiliaria: cierra el vínculo vigente con ese rol y abre el nuevo. */
export function cambiarVinculo(viviendaId: string, rol: Rol, nombre: string, desde: string, evidencia?: string) {
  const personaId = crearPersona(nombre, rol === 'inmobiliaria' ? 'juridica' : 'fisica')
  setState((s) => ({
    ...s,
    vinculos: [
      ...s.vinculos.map((l) => (l.viviendaId === viviendaId && l.rol === rol && l.hasta === null ? { ...l, hasta: desde, pendiente: l.pendiente || offline() } : l)),
      { id: uid('l'), viviendaId, personaId, rol, desde, hasta: null, evidencia, pendiente: offline() },
    ],
  }))
}

export function actualizarVivienda(id: string, patch: Partial<Omit<Vivienda, 'id'>>) {
  setState((s) => ({ ...s, viviendas: s.viviendas.map((v) => (v.id === id ? { ...v, ...patch, pendiente: v.pendiente || offline() } : v)) }))
}

/** Un ambiente propio de la vivienda ("Baño patio"): queda para la próxima vez, también al etiquetar fotos. */
export function agregarAmbiente(viviendaId: string, nombre: string) {
  setState((s) => ({ ...s, viviendas: s.viviendas.map((v) => (v.id === viviendaId && !v.ambientes?.includes(nombre) ? { ...v, ambientes: [...(v.ambientes ?? []), nombre] } : v)) }))
}

export function crearTipoPropio(label: string, tramite: boolean) {
  const id: TipoPropio['id'] = `tp-${uid('t')}`
  setState((s) => ({ ...s, tiposPropios: [...s.tiposPropios, { id, label, tramite }] }))
  return id
}

export function crearTrabajo(data: Omit<Trabajo, 'id' | 'pendiente' | 'materiales' | 'publico'> & Partial<Pick<Trabajo, 'materiales' | 'publico'>>) {
  const id = uid('t')
  setState((s) => ({
    ...s,
    trabajos: [{ materiales: [], publico: false, ...data, id, pendiente: offline() }, ...s.trabajos],
    presupuestos: s.presupuestos.map((p) => (data.presupuestoIds.includes(p.id) ? { ...p, trabajoId: id } : p)),
  }))
  return id
}

const updateTrabajo = (id: string, fn: (t: Trabajo) => Trabajo) =>
  setState((s) => ({ ...s, trabajos: s.trabajos.map((t) => (t.id === id ? { ...fn(t), pendiente: t.pendiente || offline() } : t)) }))

export const toggleTrabajoPublico = (id: string) => updateTrabajo(id, (t) => ({ ...t, publico: !t.publico }))

/** Con una foto o un archivo, lo que era "de memoria" pasa a tener respaldo. */
const conRespaldo = (t: Trabajo): Trabajo => (t.respaldo === 'memoria' ? { ...t, respaldo: 'documentos' } : t)

export function agregarFoto(foto: Omit<Foto, 'id' | 'pendiente'>) {
  setState((s) => ({ ...s, fotos: [...s.fotos, { ...foto, id: uid('f'), pendiente: offline() }] }))
  updateTrabajo(foto.trabajoId, conRespaldo)
}

export function agregarArchivo(archivo: Omit<Archivo, 'id' | 'pendiente'> & { id?: string }) {
  const id = archivo.id ?? uid('ar')
  setState((s) => ({ ...s, archivos: [...s.archivos, { ...archivo, id, pendiente: offline() }] }))
  updateTrabajo(archivo.trabajoId, conRespaldo)
  return id
}

export const borrarArchivo = (id: string) => setState((s) => ({ ...s, archivos: s.archivos.filter((a) => a.id !== id) }))

export const adjuntarCredenciales = (trabajoId: string, ids: string[]) => updateTrabajo(trabajoId, (t) => ({ ...t, credenciales: ids }))

export const toggleFotoPublica = (id: string) => setState((s) => ({ ...s, fotos: s.fotos.map((f) => (f.id === id ? { ...f, publica: !f.publica } : f)) }))

export const borrarFoto = (id: string) => setState((s) => ({ ...s, fotos: s.fotos.filter((f) => f.id !== id) }))

export function agregarMaterial(trabajoId: string, item: Item) {
  updateTrabajo(trabajoId, (t) => {
    const existente = item.materialId ? t.materiales.find((m) => m.materialId === item.materialId) : undefined
    const materiales = existente ? t.materiales.map((m) => (m === existente ? { ...m, cant: m.cant + item.cant } : m)) : [...t.materiales, item]
    return { ...t, materiales }
  })
}

export const quitarMaterial = (trabajoId: string, index: number) => updateTrabajo(trabajoId, (t) => ({ ...t, materiales: t.materiales.filter((_, i) => i !== index) }))

export const registrarPrueba = (trabajoId: string, prueba: Prueba) => updateTrabajo(trabajoId, (t) => ({ ...t, prueba }))

export function actualizarPaso(trabajoId: string, paso: PasoId, estado: EstadoPaso, numero?: string) {
  updateTrabajo(trabajoId, (t) => ({
    ...t,
    respaldo: estado === 'aprobado' && numero ? 'ecogas' : t.respaldo,
    tramite: (t.tramite ?? []).map((p) => (p.id === paso ? { ...p, estado, numero: numero ?? p.numero, fecha: today() } : p)),
  }))
}

export const terminarTrabajo = (id: string) => updateTrabajo(id, (t) => ({ ...t, estado: 'terminado', fin: today() }))

export function crearPresupuesto(data: Pick<Presupuesto, 'viviendaId' | 'clienteId' | 'clienteSuelto' | 'titulo' | 'tipo' | 'sistema'> & { trabajoId?: string }) {
  const id = uid('pr')
  setState((s) => ({
    ...s,
    presupuestos: [
      {
        ...data,
        id,
        numero: Math.max(0, ...s.presupuestos.map((p) => p.numero)) + 1,
        revision: 1,
        fecha: today(),
        validezDias: 15,
        estado: 'borrador',
        historial: [],
        items: [],
        clienteCompraMateriales: false,
        pendiente: offline(),
      },
      ...s.presupuestos,
    ],
    trabajos: data.trabajoId ? s.trabajos.map((t) => (t.id === data.trabajoId ? { ...t, presupuestoIds: [...t.presupuestoIds, id] } : t)) : s.trabajos,
  }))
  return id
}

export const updatePresupuesto = (id: string, fn: (p: Presupuesto) => Presupuesto) =>
  setState((s) => ({ ...s, presupuestos: s.presupuestos.map((p) => (p.id === id ? { ...fn(p), pendiente: p.pendiente || offline() } : p)) }))

/** Si el ítem ya está (misma referencia o descripción), suma cantidad. */
export const agregarItem = (id: string, item: ItemPresupuesto) =>
  updatePresupuesto(id, (p) => {
    const k = p.items.findIndex((i) => (item.ref ? i.ref === item.ref : i.desc === item.desc) && i.tipo === item.tipo)
    return { ...p, items: k >= 0 ? p.items.map((it, i) => (i === k ? { ...it, cant: it.cant + item.cant } : it)) : [...p.items, item] }
  })

/** Los precios de los ítems pasan a los de la lista de hoy. `n`: cuántos cambiaron. */
function conPreciosDeHoy(p: Presupuesto) {
  let n = 0
  const items = p.items.map((i) => {
    const hoy = precioActual(getState(), i.ref)
    if (hoy === undefined || hoy === i.precio) return i
    n++
    return { ...i, precio: hoy }
  })
  return { items, n }
}

export function actualizarPrecios(id: string) {
  const p = getState().presupuestos.find((x) => x.id === id)
  if (!p) return 0
  const { items, n } = conPreciosDeHoy(p)
  if (n) updatePresupuesto(id, (x) => ({ ...x, items }))
  return n
}

/** Un presupuesto enviado o aceptado no se toca: se arma la revisión siguiente, con fecha nueva y los precios de hoy. */
export function revisarPresupuesto(id: string) {
  const p = getState().presupuestos.find((x) => x.id === id)
  if (!p) return id
  const nuevo = uid('pr')
  const { items } = conPreciosDeHoy(p)
  setState((s) => ({
    ...s,
    presupuestos: [
      { ...p, id: nuevo, revision: p.revision + 1, anteriorId: p.id, siguienteId: undefined, fecha: today(), estado: 'borrador', historial: [], items, pendiente: offline() },
      ...s.presupuestos.map((x) => (x.id === id ? { ...x, siguienteId: nuevo } : x)),
    ],
    trabajos: s.trabajos.map((t) => (t.presupuestoIds.includes(id) ? { ...t, presupuestoIds: t.presupuestoIds.map((x) => (x === id ? nuevo : x)) } : t)),
  }))
  return nuevo
}

/** La persona sin agendar aceptó: el presupuesto pasa a la vivienda nueva, con ella como propietaria. */
export function pasarAVivienda(presupuestoId: string, viviendaId: string) {
  const p = getState().presupuestos.find((x) => x.id === presupuestoId)
  if (!p?.clienteSuelto) return
  const clienteId = crearPersona(p.clienteSuelto.nombre)
  if (p.clienteSuelto.telefono) actualizarTelefono(clienteId, p.clienteSuelto.telefono)
  setState((s) => ({
    ...s,
    vinculos: [...s.vinculos, { id: uid('l'), viviendaId, personaId: clienteId, rol: 'propietario', desde: today(), hasta: null, pendiente: offline() }],
    presupuestos: s.presupuestos.map((x) => (x.id === presupuestoId ? { ...x, viviendaId, clienteId, clienteSuelto: undefined } : x)),
  }))
}

export const setPrecioPropio = (ref: string, precio: number) => setState((s) => ({ ...s, preciosPropios: { ...s.preciosPropios, [ref]: Math.max(0, Math.round(precio)) } }))

export const volverAReferencia = (refs: string[]) =>
  setState((s) => ({ ...s, preciosPropios: Object.fromEntries(Object.entries(s.preciosPropios).filter(([k]) => !refs.includes(k))) }))

/** Sube o baja un grupo entero en porcentaje, sobre el precio que tenga hoy cada ítem. */
export function ajustarGrupo(grupo: GrupoPrecio, porcentaje: number) {
  const f = 1 + porcentaje / 100
  setState((s) => {
    const preciosPropios = { ...s.preciosPropios }
    for (const x of PRECIOS_REF.filter((r) => r.grupo === grupo)) preciosPropios[x.id] = Math.round((preciosPropios[x.id] ?? x.precio) * f)
    const itemsPropios = grupo === 'mano' ? s.itemsPropios.map((i) => ({ ...i, precio: Math.round(i.precio * f) })) : s.itemsPropios
    return { ...s, preciosPropios, itemsPropios }
  })
}

export function crearItemPropio(item: Omit<ItemPropio, 'id'>) {
  const id = uid('ip')
  setState((s) => ({ ...s, itemsPropios: [...s.itemsPropios, { ...item, id }] }))
  return id
}

export const actualizarItemPropio = (id: string, precio: number) =>
  setState((s) => ({ ...s, itemsPropios: s.itemsPropios.map((i) => (i.id === id ? { ...i, precio: Math.max(0, Math.round(precio)) } : i)) }))

export function guardarCredencial(c: Omit<Credencial, 'id'> & { id?: string }) {
  const id = c.id ?? uid('cr')
  setState((s) => ({ ...s, credenciales: s.credenciales.some((x) => x.id === id) ? s.credenciales.map((x) => (x.id === id ? { ...c, id } : x)) : [...s.credenciales, { ...c, id }] }))
  return id
}

export const borrarCredencial = (id: string) => setState((s) => ({ ...s, credenciales: s.credenciales.filter((c) => c.id !== id) }))
export const cambiarCantidad = (id: string, index: number, cant: number) =>
  updatePresupuesto(id, (p) => ({ ...p, items: cant <= 0 ? p.items.filter((_, i) => i !== index) : p.items.map((it, i) => (i === index ? { ...it, cant } : it)) }))
/** Modo "Con matrícula (2027)": Cuscus tiene su matrícula de 3ª categoría y firma sus trabajos. */
export function setConMatricula(value: boolean) {
  const { vence: _vence, ...matricula } = MATRICULA_2027
  setState((s) => ({
    ...s,
    conMatricula: value,
    personas: s.personas.map((p) => (p.id === YO ? { ...p, matricula: value ? matricula : undefined } : p)),
  }))
  toast(value ? 'Modo 2027: Cuscus con matrícula de 3ª categoría' : 'Modo hoy: matrícula en trámite', 'ok')
}

export function crearAnomalia(data: Omit<Anomalia, 'id' | 'estado' | 'pendiente'>) {
  setState((s) => ({ ...s, anomalias: [{ ...data, id: uid('an'), estado: 'detectada', pendiente: offline() }, ...s.anomalias] }))
}

const updateAnomalia = (id: string, fn: (a: Anomalia) => Anomalia) =>
  setState((s) => ({ ...s, anomalias: s.anomalias.map((a) => (a.id === id ? { ...fn(a), pendiente: a.pendiente || offline() } : a)) }))

/** `personaId` vacío: se le avisó a alguien que no está cargado en la vivienda. */
export const avisarAnomalia = (id: string, personaId?: string) => updateAnomalia(id, (a) => ({ ...a, estado: 'avisada', avisadoA: personaId, avisadoFecha: today() }))
export const resolverAnomalia = (id: string) => updateAnomalia(id, (a) => ({ ...a, estado: 'resuelta', resueltaFecha: today() }))

/** Subdivisión: del lote sale uno nuevo (se crea la vivienda). Unificación: otra vivienda se une a esta. */
export function registrarCatastro(tipo: 'subdivision' | 'unificacion', viviendaId: string, fecha: string, otra: { direccion?: string; viviendaId?: string }) {
  const s = getState()
  const v = s.viviendas.find((x) => x.id === viviendaId)!
  let otraId = otra.viviendaId
  if (tipo === 'subdivision') {
    otraId = crearVivienda({ direccion: otra.direccion!, localidad: v.localidad, barrio: v.barrio, tipo: 'casa', gps: { lat: v.gps.lat - 0.0003, lng: v.gps.lng - 0.0004 } })
  }
  if (!otraId) return
  const evento = tipo === 'subdivision' ? { origen: [viviendaId], destino: [viviendaId, otraId] } : { origen: [viviendaId, otraId], destino: [viviendaId] }
  setState((st) => ({ ...st, catastro: [...st.catastro, { id: uid('c'), tipo, fecha, ...evento, pendiente: offline() }] }))
  return otraId
}

export function invitar(viviendaId: string, nombre: string, rol: Acceso['rol']) {
  setState((s) => ({ ...s, accesos: [...s.accesos, { id: uid('ac'), viviendaId, nombre, rol, tipo: 'invitacion', estado: 'aprobado', fecha: today() }] }))
}

/** Pasar la carpeta a otro gasista: queda esperando que el dueño lo apruebe. */
export function pedirTraspaso(viviendaId: string, nombre: string) {
  setState((s) => ({ ...s, accesos: [...s.accesos, { id: uid('ac'), viviendaId, nombre, rol: 'gasista', tipo: 'traspaso', estado: 'pendiente', fecha: today() }] }))
}

export const resolverAcceso = (id: string, aprobado: boolean) =>
  setState((s) => ({ ...s, accesos: s.accesos.map((a) => (a.id === id ? { ...a, estado: aprobado ? 'aprobado' : 'rechazado' } : a)) }))

export function crearSolicitud(data: Omit<Solicitud, 'id' | 'fecha' | 'estado'>) {
  setState((s) => ({ ...s, solicitudes: [{ ...data, id: uid('so'), fecha: today(), estado: 'pendiente' }, ...s.solicitudes] }))
}

/** El gasista confirma lo que avisó el propietario. Si es una venta o un inquilino nuevo, se registra el cambio. */
export function confirmarSolicitud(id: string) {
  const so = getState().solicitudes.find((x) => x.id === id)
  if (!so) return
  if ((so.tipo === 'venta' || so.tipo === 'inquilino') && so.nombre) {
    cambiarVinculo(so.viviendaId, so.tipo === 'venta' ? 'propietario' : 'inquilino', so.nombre, so.desde ?? so.fecha, 'Lo avisó el propietario')
  }
  setState((s) => ({ ...s, solicitudes: s.solicitudes.map((x) => (x.id === id ? { ...x, estado: 'confirmada' } : x)) }))
}

export const actualizarTelefono = (personaId: string, telefono: string) =>
  setState((s) => ({ ...s, personas: s.personas.map((p) => (p.id === personaId ? { ...p, telefono } : p)) }))

export function crearCalculo(data: Pick<Calculo, 'titulo' | 'sistema'> & { trabajoId?: string }) {
  const id = uid('calc')
  const diametro = SISTEMAS[data.sistema].usuales[0]
  setState((s) => ({ ...s, calculos: [{ ...data, id, fecha: today(), tramos: [{ letra: 'A', largo: 0, diametro, accesorios: {} }], pendiente: offline() }, ...s.calculos] }))
  return id
}

export const updateCalculo = (id: string, fn: (c: Calculo) => Calculo) =>
  setState((s) => ({ ...s, calculos: s.calculos.map((c) => (c.id === id ? { ...fn(c), pendiente: c.pendiente || offline() } : c)) }))

/** Suma la lista del cálculo a los materiales del trabajo (no pisa lo que ya estaba: suma cantidades iguales). Devuelve cuántos ítems tocó. */
export function cargarCalculoEnTrabajo(calcId: string, trabajoId: string) {
  const c = getState().calculos.find((x) => x.id === calcId)
  if (!c) return 0
  const { canios, accesorios } = totalesCalculo(c)
  const items = [...canios, ...accesorios]
  updateTrabajo(trabajoId, (t) => {
    const materiales = [...t.materiales]
    for (const i of items) {
      const k = materiales.findIndex((m) => m.desc.toLowerCase() === i.desc.toLowerCase() && m.unidad === i.unidad)
      if (k >= 0) materiales[k] = { ...materiales[k], cant: Math.round((materiales[k].cant + i.cant) * 10) / 10 }
      else materiales.push({ desc: i.desc, cant: i.cant, unidad: i.unidad })
    }
    return { ...t, materiales }
  })
  return items.length
}

/** El nombre con el que alguien se registró en la demo. */
export const renombrar = (personaId: string, nombre: string) => setState((s) => ({ ...s, personas: s.personas.map((p) => (p.id === personaId ? { ...p, nombre } : p)) }))

/** El estado se puede cambiar siempre, para cualquier lado: queda en el historial con la fecha. */
export const cambiarEstadoPresupuesto = (id: string, estado: EstadoPresupuesto) =>
  updatePresupuesto(id, (p) => (p.estado === estado ? p : { ...p, estado, historial: [...p.historial, { estado, fecha: today() }] }))
