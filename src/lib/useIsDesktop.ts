import { useEffect, useState } from 'react'

const DESKTOP_QUERY = '(min-width: 1024px)'

export function useIsDesktop() {
  const [is, setIs] = useState(() => matchMedia(DESKTOP_QUERY).matches)
  useEffect(() => {
    const mq = matchMedia(DESKTOP_QUERY)
    const on = () => setIs(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return is
}

/** Abre la hoja de la demo desde cualquier lado (por ejemplo, el cartel de bienvenida del celular). */
export const openDemoSheet = () => window.dispatchEvent(new Event('bitacora:demo-open'))
