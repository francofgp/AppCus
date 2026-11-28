import type { EstadoPaso, EstadoPresupuesto, Foto, ItemPresupuesto, Item, PasoId, Presupuesto, Prueba, Rol, Trabajo, Vivienda } from '@/data/types'
import { today } from '@/lib/dates'
import { uid } from '@/lib/utils'
import { getState, initialState, setState, type RolDemo } from './store'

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
  const s = getState()
  const n = s.trabajos.filter((t) => t.pendiente).length + s.fotos.filter((f) => f.pendiente).length + s.viviendas.filter((v) => v.pendiente).length
  if (!n) return
  setState((st) => ({ ...st, syncing: true }))
  syncTimer = setTimeout(() => {
    setState((st) => ({
      ...st,
      syncing: false,
      trabajos: st.trabajos.map((t) => (t.pendiente ? { ...t, pendiente: false } : t)),
      fotos: st.fotos.map((f) => (f.pendiente ? { ...f, pendiente: false } : f)),
      viviendas: st.viviendas.map((v) => (v.pendiente ? { ...v, pendiente: false } : v)),
    }))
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
      ...s.vinculos.map((l) => (l.viviendaId === viviendaId && l.rol === rol && l.hasta === null ? { ...l, hasta: desde } : l)),
      { id: uid('l'), viviendaId, personaId, rol, desde, hasta: null, evidencia },
    ],
  }))
}

export function crearTrabajo(data: Omit<Trabajo, 'id' | 'pendiente' | 'materiales' | 'publico'> & Partial<Pick<Trabajo, 'materiales' | 'publico'>>) {
  const id = uid('t')
  setState((s) => ({ ...s, trabajos: [{ materiales: [], publico: false, ...data, id, pendiente: offline() }, ...s.trabajos] }))
  return id
}

const updateTrabajo = (id: string, fn: (t: Trabajo) => Trabajo) =>
  setState((s) => ({ ...s, trabajos: s.trabajos.map((t) => (t.id === id ? { ...fn(t), pendiente: t.pendiente || offline() } : t)) }))

export const toggleTrabajoPublico = (id: string) => updateTrabajo(id, (t) => ({ ...t, publico: !t.publico }))

export function agregarFoto(foto: Omit<Foto, 'id' | 'pendiente'>) {
  setState((s) => ({ ...s, fotos: [...s.fotos, { ...foto, id: uid('f'), pendiente: offline() }] }))
}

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

export function crearPresupuesto(data: Pick<Presupuesto, 'viviendaId' | 'clienteId' | 'titulo'> & { trabajoId?: string }) {
  const id = uid('pr')
  setState((s) => ({
    ...s,
    presupuestos: [
      { ...data, id, numero: Math.max(0, ...s.presupuestos.map((p) => p.numero)) + 1, fecha: today(), validezDias: 15, estado: 'borrador', items: [] },
      ...s.presupuestos,
    ],
  }))
  return id
}

const updatePresupuesto = (id: string, fn: (p: Presupuesto) => Presupuesto) => setState((s) => ({ ...s, presupuestos: s.presupuestos.map((p) => (p.id === id ? fn(p) : p)) }))

export const agregarItem = (id: string, item: ItemPresupuesto) => updatePresupuesto(id, (p) => ({ ...p, items: [...p.items, item] }))
export const cambiarCantidad = (id: string, index: number, cant: number) =>
  updatePresupuesto(id, (p) => ({ ...p, items: cant <= 0 ? p.items.filter((_, i) => i !== index) : p.items.map((it, i) => (i === index ? { ...it, cant } : it)) }))
export const cambiarEstadoPresupuesto = (id: string, estado: EstadoPresupuesto) => updatePresupuesto(id, (p) => ({ ...p, estado }))
