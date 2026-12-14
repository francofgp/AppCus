import { useRef } from 'react'
import { CloudUpload, Paperclip, Trash2 } from 'lucide-react'
import { abrirArchivo, borrarBlob, conVistaPrevia, extension, fmtPeso, guardarBlob } from '@/lib/archivos'
import { fmtFecha, today } from '@/lib/dates'
import { cn, uid } from '@/lib/utils'
import { agregarArchivo, borrarArchivo, toast } from '@/state/actions'
import { getState, useDemo } from '@/state/store'

/** Planos, PDF, DWG y facturas de un trabajo. Imágenes y PDF se abren; el resto se guarda el original. */
export function ArchivosTrabajo({ trabajoId, soloLectura }: { trabajoId: string; soloLectura?: boolean }) {
  const archivos = useDemo((s) => s.archivos.filter((a) => a.trabajoId === trabajoId))
  const syncing = useDemo((s) => s.syncing)
  const ref = useRef<HTMLInputElement>(null)
  return (
    <div className="flex flex-col gap-2">
      {archivos.length ? (
        <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-surface">
          {archivos.map((a) => (
            <li key={a.id} className="flex items-center gap-3 px-3 py-2.5">
              <button
                type="button"
                onClick={async () => {
                  if (!(await abrirArchivo(a.id, a.nombre).catch(() => false))) toast('El archivo quedó en otro navegador: en esta demo vive solo donde se cargó')
                }}
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
              >
                <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl text-[10px] font-extrabold', /pdf/i.test(a.mime + a.nombre) ? 'bg-danger-soft text-danger' : 'bg-info-soft text-info')}>{extension(a.nombre)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-bold">{a.nombre}</span>
                  <span className="block text-[12px] text-muted">
                    {fmtPeso(a.peso)} · {fmtFecha(a.fecha)} · {conVistaPrevia(a.mime, a.nombre) ? 'tocá para verlo' : 'se guarda el original, sin vista previa'}
                  </span>
                </span>
              </button>
              {a.pendiente && (
                <span className="grid size-6 place-items-center rounded-full bg-warn text-white" title={syncing ? 'Subiendo' : 'En el celular, sin subir'}>
                  <CloudUpload className={cn('size-3.5', syncing && 'animate-blink')} aria-hidden />
                  <span className="sr-only">{syncing ? 'Subiendo' : 'Sin subir'}</span>
                </span>
              )}
              {!soloLectura && (
                <button
                  type="button"
                  onClick={() => {
                    borrarArchivo(a.id)
                    void borrarBlob(a.id).catch(() => undefined)
                  }}
                  aria-label={`Borrar ${a.nombre}`}
                  className="grid size-8 cursor-pointer place-items-center rounded-full text-muted hover:bg-surface-2"
                >
                  <Trash2 className="size-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border border-dashed border-line px-3 py-4 text-[14px] text-muted">Sin archivos. Sumá el plano, el PDF del trámite o la factura.</p>
      )}
      {!soloLectura && (
        <>
          <input
            ref={ref}
            type="file"
            multiple
            className="sr-only"
            tabIndex={-1}
            aria-label="Agregar archivos"
            onChange={async (e) => {
              const files = [...(e.target.files ?? [])]
              e.target.value = ''
              for (const f of files) {
                const id = uid('ar')
                await guardarBlob(id, f).catch(() => undefined)
                agregarArchivo({ id, trabajoId, nombre: f.name, mime: f.type, peso: f.size, fecha: today() })
              }
              if (files.length) toast(getState().offline ? 'Guardado en el celular. Se sube cuando vuelva la señal.' : `${files.length} archivo${files.length > 1 ? 's' : ''} guardado${files.length > 1 ? 's' : ''}`, 'ok')
            }}
          />
          <button type="button" onClick={() => ref.current?.click()} className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-dashed border-line text-[14px] font-bold hover:border-grafito-3">
            <Paperclip className="size-4" aria-hidden /> Agregar archivos
          </button>
        </>
      )}
    </div>
  )
}
