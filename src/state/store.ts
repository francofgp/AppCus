import { useRef, useSyncExternalStore } from 'react'
import { CATASTRO, CREDENCIALES, PERSONAS, VINCULOS, VIVIENDAS, seedAccesos, seedAnomalias, seedCalculos, seedFotos, seedPresupuestos, seedSolicitudes, seedTrabajos } from '@/data/seed'
import type { Acceso, Anomalia, Archivo, Calculo, Credencial, EventoCatastro, Foto, ItemPropio, Persona, Presupuesto, Solicitud, TipoPropio, Trabajo, Vinculo, Vivienda } from '@/data/types'
import { today } from '@/lib/dates'

/**
 * Estado de la demo. Vive en localStorage y se sincroniza entre pestañas: el celular, la PC
 * y el perfil público ven lo mismo en vivo. Un día nuevo arranca una demo nueva.
 */
export type RolDemo = 'gasista' | 'propietario' | 'inmobiliaria'

export type DemoState = {
  version: number
  day: string
  entered: boolean
  rol: RolDemo
  /** Interruptor "Sin señal" del celular. Lo que se carga sin señal queda `pendiente`. */
  offline: boolean
  syncing: boolean
  /** Modo "Con matrícula (2027)": Cuscus pasa a firmar sus propios trabajos. */
  conMatricula: boolean
  anomalias: Anomalia[]
  catastro: EventoCatastro[]
  accesos: Acceso[]
  solicitudes: Solicitud[]
  calculos: Calculo[]
  personas: Persona[]
  viviendas: Vivienda[]
  vinculos: Vinculo[]
  trabajos: Trabajo[]
  fotos: Foto[]
  archivos: Archivo[]
  presupuestos: Presupuesto[]
  /** Lo que es de la cuenta del gasista: tipos de trabajo, precios e ítems propios, credenciales. */
  tiposPropios: TipoPropio[]
  preciosPropios: Record<string, number>
  itemsPropios: ItemPropio[]
  credenciales: Credencial[]
}

const KEY = 'bitacora-demo'
const VERSION = 4

export function initialState(): DemoState {
  const hoy = today()
  return {
    version: VERSION,
    day: hoy,
    entered: false,
    rol: 'gasista',
    offline: false,
    syncing: false,
    conMatricula: false,
    anomalias: seedAnomalias(),
    catastro: CATASTRO,
    accesos: seedAccesos(hoy),
    solicitudes: seedSolicitudes(hoy),
    calculos: seedCalculos(hoy),
    personas: PERSONAS,
    viviendas: VIVIENDAS,
    vinculos: VINCULOS,
    trabajos: seedTrabajos(hoy),
    fotos: seedFotos(hoy),
    archivos: [],
    presupuestos: seedPresupuestos(hoy),
    tiposPropios: [{ id: 'tp-revision', label: 'Revisión anual', tramite: false }],
    preciosPropios: {},
    itemsPropios: [],
    credenciales: CREDENCIALES,
  }
}

function load(): DemoState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState
      // Lo cargado se conserva entre días: solo se arranca de cero si cambia la forma de los datos (VERSION).
      if (parsed.version === VERSION) return { ...parsed, syncing: false }
    }
  } catch {
    /* estado corrupto: se arranca de cero */
  }
  return initialState()
}

let state: DemoState = load()
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export const getState = () => state

let avisoSinLugar = false

export function setState(fn: (s: DemoState) => DemoState) {
  state = fn(state)
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
    avisoSinLugar = false
  } catch {
    // Sin espacio (muchas fotos): la demo sigue en memoria, pero se avisa una vez porque al recargar se pierde.
    if (!avisoSinLugar) {
      avisoSinLugar = true
      window.dispatchEvent(new CustomEvent('bitacora:toast', { detail: { text: 'Se llenó el lugar de la demo en este navegador: lo último no se guarda al recargar. Borrá alguna foto o reiniciá.', tone: 'info' } }))
    }
  }
  emit()
}

window.addEventListener('storage', (e) => {
  if (e.key !== KEY) return
  state = load()
  emit()
})

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

/**
 * Los selectores pueden devolver arrays nuevos (filter, map): el resultado se guarda mientras
 * el estado no cambie, así useSyncExternalStore recibe siempre el mismo valor y no entra en loop.
 */
export function useDemo<T>(select: (s: DemoState) => T): T {
  const cache = useRef<{ s: DemoState; sel: (s: DemoState) => T; v: T } | null>(null)
  const get = () => {
    const c = cache.current
    if (c && c.s === state && c.sel === select) return c.v
    const v = select(state)
    cache.current = { s: state, sel: select, v }
    return v
  }
  return useSyncExternalStore(subscribe, get)
}
