import { useState } from 'react'
import { Link } from 'react-router'
import { Cloud, CloudUpload, FolderLock, Smartphone } from 'lucide-react'
import { useDemo } from '@/state/store'
import { ordenarViviendas, trabajosDe } from '@/state/selectors'
import { Screen, ScreenHeader } from '@/components/app/layout'
import { FotoThumb, FotoViewer } from '@/components/bitacora/Fotos'
import { DemoTag } from '@/components/ui/primitives'

/** La carpeta de la app: las fotos no van a la galería del celular. Sin señal quedan en el celular y suben solas. */
export function Fotos() {
  const s = useDemo((st) => st)
  const [abierta, setAbierta] = useState<string | null>(null)
  const enCelular = s.fotos.filter((f) => f.pendiente).length
  const viviendas = ordenarViviendas(s.viviendas)
    .map((v) => ({ v, trabajos: trabajosDe(s, v.id).map((t) => ({ t, fotos: s.fotos.filter((f) => f.trabajoId === t.id) })).filter((x) => x.fotos.length) }))
    .filter((x) => x.trabajos.length)
  return (
    <Screen>
      <ScreenHeader back title="Fotos de Vitruvio" />
      <div className="flex flex-col gap-5 px-4">
        <div className="rounded-3xl border border-line bg-surface p-4">
          <p className="flex items-center gap-2 text-[15px] font-bold">
            <FolderLock className="size-5" aria-hidden /> No se guardan en tu galería
          </p>
          <p className="mt-1 text-[13px] leading-snug text-muted">
            Las fotos que sacás con Vitruvio quedan acá, ordenadas por vivienda y trabajo. Sin señal se guardan en el celular y se suben solas cuando vuelve, para verlas en la PC. <DemoTag>SIMULADO</DemoTag>
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-surface-2 py-2.5">
              <Smartphone className="mx-auto size-4 text-warn" aria-hidden />
              <p className="mt-1 font-display text-[22px] tabular">{s.syncing ? 0 : enCelular}</p>
              <p className="text-[11.5px] text-muted">en el celular</p>
            </div>
            <div className="rounded-2xl bg-surface-2 py-2.5">
              <CloudUpload className="mx-auto size-4 text-info" aria-hidden />
              <p className="mt-1 font-display text-[22px] tabular">{s.syncing ? enCelular : 0}</p>
              <p className="text-[11.5px] text-muted">subiendo</p>
            </div>
            <div className="rounded-2xl bg-surface-2 py-2.5">
              <Cloud className="mx-auto size-4 text-ok" aria-hidden />
              <p className="mt-1 font-display text-[22px] tabular">{s.fotos.length - enCelular}</p>
              <p className="text-[11.5px] text-muted">en la nube</p>
            </div>
          </div>
        </div>

        {viviendas.map(({ v, trabajos }) => (
          <section key={v.id}>
            <Link to={`/app/vivienda/${v.id}`} className="mb-2 block px-1 text-[15px] font-extrabold underline-offset-2 hover:underline">
              {v.direccion}
              {v.unidad && <span className="text-muted">, {v.unidad}</span>}
            </Link>
            <div className="flex flex-col gap-3">
              {trabajos.map(({ t, fotos }) => (
                <div key={t.id}>
                  <Link to={`/app/trabajo/${t.id}`} className="mb-1.5 block px-1 text-[12.5px] font-semibold text-muted underline-offset-2 hover:underline">
                    {t.titulo} · {fotos.length} foto{fotos.length > 1 && 's'}
                  </Link>
                  <div className="grid grid-cols-4 gap-1.5">
                    {fotos.map((f) => (
                      <FotoThumb key={f.id} foto={f} onClick={() => setAbierta(f.id)} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
      <FotoViewer fotoId={abierta} onClose={() => setAbierta(null)} />
    </Screen>
  )
}
