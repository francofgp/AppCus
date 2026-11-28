/** Fechas como `AAAA-MM-DD`, siempre en hora local. */

const pad = (n: number) => String(n).padStart(2, '0')

export const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const parseISO = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const addDays = (s: string, days: number) => {
  const d = parseISO(s)
  d.setDate(d.getDate() + days)
  return toISODate(d)
}

export const today = () => toISODate(new Date())

export const nowHHMM = () => {
  const d = new Date()
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

/** "12 mar 2016" */
export const fmtFecha = (s: string) => {
  const d = parseISO(s)
  return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`
}

/** "12 de marzo de 2016" */
export const fmtFechaLarga = (s: string) => {
  const d = parseISO(s)
  return `${d.getDate()} de ${MESES_LARGOS[d.getMonth()]} de ${d.getFullYear()}`
}

/** "mar 2016" */
export const fmtMes = (s: string) => {
  const d = parseISO(s)
  return `${MESES[d.getMonth()]} ${d.getFullYear()}`
}

export const year = (s: string) => Number(s.slice(0, 4))

/** "hoy", "ayer", "hace 5 días" o la fecha. */
export const fmtRelativa = (s: string) => {
  const diff = Math.round((parseISO(today()).getTime() - parseISO(s).getTime()) / 86400000)
  if (diff === 0) return 'hoy'
  if (diff === 1) return 'ayer'
  if (diff > 1 && diff < 30) return `hace ${diff} días`
  return fmtFecha(s)
}
