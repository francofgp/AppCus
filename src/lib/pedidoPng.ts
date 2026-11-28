import type { Calculo } from '@/data/types'
import { totalesCalculo } from '@/state/selectors'
import { fmtFecha } from './dates'

/** Dibuja el pedido para el corralón en un PNG (sin precios) y lo descarga. */
export function descargarPedidoPng(c: Calculo, gasista: string) {
  const { canios, accesorios } = totalesCalculo(c)
  const filas = [...canios, ...accesorios]
  const W = 900
  const H = 260 + filas.length * 52 + 90
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const font = (peso: number, px: number) => `${peso} ${px}px "Archivo Variable", system-ui, sans-serif`
  ctx.fillStyle = '#fffdf8'
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = '#f2b705'
  ctx.fillRect(0, 0, W, 14)
  ctx.fillStyle = '#1f1d1a'
  ctx.font = font(800, 40)
  ctx.fillText('Pedido de materiales', 48, 84)
  ctx.font = font(500, 22)
  ctx.fillStyle = '#69625a'
  ctx.fillText(`${c.titulo} · sistema ${c.sistema}`, 48, 122)
  ctx.fillText(`${gasista} · ${fmtFecha(c.fecha)}`, 48, 154)
  ctx.fillStyle = '#1f1d1a'
  ctx.fillRect(48, 190, W - 96, 3)
  ctx.font = font(700, 18)
  ctx.fillText('MATERIAL', 48, 224)
  ctx.textAlign = 'right'
  ctx.fillText('CANTIDAD', W - 48, 224)
  filas.forEach((f, i) => {
    const y = 270 + i * 52
    ctx.textAlign = 'left'
    ctx.font = font(500, 24)
    ctx.fillStyle = '#1f1d1a'
    ctx.fillText(f.desc, 48, y)
    ctx.textAlign = 'right'
    ctx.font = font(800, 24)
    ctx.fillText(`${String(f.cant).replace('.', ',')} ${f.unidad}`, W - 48, y)
    ctx.fillStyle = '#ddd6c8'
    ctx.fillRect(48, y + 18, W - 96, 1)
  })
  ctx.textAlign = 'left'
  ctx.font = font(500, 18)
  ctx.fillStyle = '#69625a'
  ctx.fillText('Hecho con Bitácora (prototipo). Cálculo de ejemplo.', 48, H - 40)
  const a = document.createElement('a')
  a.href = canvas.toDataURL('image/png')
  a.download = `pedido-${c.id}.png`
  a.click()
}
