import { Building, Home, Store } from 'lucide-react'
import { infoTipo } from '@/state/selectors'
import type { Persona, TipoVivienda, Trabajo } from '@/data/types'

export function quienHizo(t: Trabajo, yo = 'Cuscus') {
  if (t.hizo.quien === 'yo') return yo
  if (t.hizo.quien === 'otro') return t.hizo.nombre ?? 'Otro gasista'
  return 'No se sabe'
}

/** En el celular (sin señal) → subiendo → en la nube. La foto nunca va a la galería. */
export const estadoFoto = (f: { pendiente?: boolean }, syncing: boolean) => (!f.pendiente ? 'en la nube' : syncing ? 'subiendo…' : 'en el celular, se sube cuando vuelva la señal')

export const tipoLabel = (t: Trabajo) => infoTipo(t.tipo).label

/** Siempre devuelve texto: un firmante cargado a mano puede no tener matrícula. */
export function matriculaTexto(p?: Persona) {
  if (!p?.matricula) return 'sin matrícula cargada'
  return `Mat. ${p.matricula.distribuidora} N° ${p.matricula.numero} · ${p.matricula.categoria}ª cat.`
}

export const TIPO_VIVIENDA_ICON: Record<TipoVivienda, typeof Home> = { casa: Home, departamento: Building, ph: Building, local: Store }
