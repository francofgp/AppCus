import { Link } from 'react-router'
import { ArrowUpRight, ChevronRight, Copy, FolderLock, LogOut, ShieldCheck, Tags } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { YO } from '@/data/seed'
import { salir, setConMatricula, toast } from '@/state/actions'
import { cn } from '@/lib/utils'
import { useDemo } from '@/state/store'
import { ScreenHeader } from '@/components/app/layout'
import { matriculaTexto } from '@/lib/textos'
import { Avatar, Badge, Card, SectionTitle } from '@/components/ui/primitives'
import { MisCredenciales } from '@/components/bitacora/Credenciales'

export function Perfil() {
  const s = useDemo((st) => st)
  const mios = s.trabajos.filter((t) => t.hizo.quien === 'yo')
  const publicos = mios.filter((t) => t.publico)
  const firmante = s.personas.find((p) => p.id === 'p-peralta')
  const url = `${window.location.origin}/perfil/cuscus`
  const yo = s.personas.find((p) => p.id === YO)!

  return (
    <div>
      <ScreenHeader title="Perfil" />
      <div className="flex flex-col gap-5 px-4">
        <Card className="flex items-center gap-4 p-4">
          <Avatar name={yo.nombre} tone="dark" className="size-16 text-[20px]" />
          <div>
            <p className="font-display text-[24px]">{yo.nombre}</p>
            <p className="text-[14px] text-muted">Gasista · Villa María</p>
            <Badge tone={s.conMatricula ? 'ok' : 'gas'} className="mt-1.5">
              {s.conMatricula ? matriculaTexto(yo) : 'Matrícula en trámite (3ª categoría)'}
            </Badge>
          </div>
        </Card>

        <div>
          <p className="mb-1.5 px-1 text-[12px] font-extrabold tracking-[0.08em] text-muted uppercase">Ver la demo como</p>
          <div role="radiogroup" aria-label="Matrícula" className="grid grid-cols-2 rounded-2xl bg-surface-2 p-1 text-[14px] font-bold">
            {[
              { v: false, label: 'Hoy' },
              { v: true, label: 'Con matrícula (2027)' },
            ].map(({ v, label }) => (
              <button
                key={label}
                type="button"
                role="radio"
                aria-checked={s.conMatricula === v}
                onClick={() => s.conMatricula !== v && setConMatricula(v)}
                className={cn('h-10 cursor-pointer rounded-xl transition-colors', s.conMatricula === v ? 'bg-surface shadow-sm' : 'text-muted')}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <section>
          <SectionTitle>Mis credenciales</SectionTitle>
          <MisCredenciales />
        </section>

        <div className="flex flex-col divide-y divide-line rounded-3xl border border-line bg-surface">
          {[
            { to: '/app/precios', icon: Tags, t: 'Mis precios', d: 'Mano de obra, materiales y artefactos' },
            { to: '/app/fotos', icon: FolderLock, t: 'Fotos de Vitruvio', d: `${s.fotos.length} fotos, fuera de tu galería` },
          ].map((x) => (
            <Link key={x.to} to={x.to} className="flex items-center gap-3 px-4 py-3 press-row first:rounded-t-3xl last:rounded-b-3xl">
              <x.icon className="size-5 shrink-0" aria-hidden />
              <span className="flex-1">
                <span className="block text-[14.5px] font-bold">{x.t}</span>
                <span className="block text-[12.5px] text-muted">{x.d}</span>
              </span>
              <ChevronRight className="size-4 text-muted" aria-hidden />
            </Link>
          ))}
        </div>

        {s.conMatricula && (
          <Card className="p-4">
            <p className="flex items-center gap-2 text-[15px] font-bold">
              <ShieldCheck className="size-5 text-ok" aria-hidden /> Tu matrícula
            </p>
            <p className="mt-1 text-[14px]">{matriculaTexto(yo)}</p>
            <p className="mt-0.5 text-[12.5px] text-muted">Vence el 31 de marzo de 2028 · se renueva online. Firmás tus propios trabajos.</p>
            <p className="mt-2 rounded-xl bg-surface-2 p-2.5 text-[12.5px] leading-snug text-grafito-3">
              3ª categoría: solo viviendas unifamiliares, con un consumo total de hasta 5 m³/h. Para más, firma un matriculado de 2ª o 1ª.
            </p>
          </Card>
        )}

        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            { n: mios.length, l: 'trabajos' },
            { n: new Set(mios.map((t) => t.viviendaId)).size, l: 'viviendas' },
            { n: publicos.length, l: 'en el perfil' },
          ].map((x) => (
            <div key={x.l} className="rounded-2xl border border-line bg-surface py-3">
              <p className="font-display text-[26px] tabular">{x.n}</p>
              <p className="text-[12px] text-muted">{x.l}</p>
            </div>
          ))}
        </div>

        <section>
          <SectionTitle>Tu perfil público</SectionTitle>
          <Card className="p-4">
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-white p-1.5">
                <QRCodeSVG value={url} size={72} fgColor="#1f1d1a" title="Código QR de tu perfil público" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-bold">{url.replace(/^https?:\/\//, '')}</p>
                <p className="mt-0.5 text-[12.5px] text-muted">Tus trabajos como un CV. Sin direcciones, nombres de clientes ni precios.</p>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(url)
                  toast('Link copiado', 'ok')
                }}
                className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-line text-[14px] font-bold"
              >
                <Copy className="size-4" aria-hidden /> Copiar link
              </button>
              <Link to="/perfil/cuscus" className="flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-gas text-[14px] font-bold text-grafito">
                Ver perfil <ArrowUpRight className="size-4" aria-hidden />
              </Link>
            </div>
          </Card>
        </section>

        {firmante && !s.conMatricula && (
          <section>
            <SectionTitle>Matriculado que te firma</SectionTitle>
            <Card className="flex items-center gap-3 p-3">
              <ShieldCheck className="size-6 text-ok" aria-hidden />
              <div>
                <p className="text-[14.5px] font-bold">{firmante.nombre}</p>
                <p className="text-[12.5px] text-muted">{matriculaTexto(firmante)}</p>
              </div>
            </Card>
            <p className="mt-2 px-1 text-[12.5px] leading-snug text-muted">Hasta que tengas tu matrícula (enero-febrero de 2027), los trabajos que pasan por Ecogas llevan su firma.</p>
          </section>
        )}

        <button type="button" onClick={salir} className="flex cursor-pointer items-center justify-center gap-2 py-2 text-[14px] font-semibold text-muted">
          <LogOut className="size-4" aria-hidden /> Salir de la demo
        </button>
      </div>
    </div>
  )
}
