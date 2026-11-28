import { useState } from 'react'
import { Link } from 'react-router'
import { BadgeCheck, EyeOff, MapPin, Phone } from 'lucide-react'
import { ETAPAS, TIPOS_TRABAJO } from '@/data/catalogo'
import type { TipoTrabajo } from '@/data/types'
import { YO } from '@/data/seed'
import { fmtMes } from '@/lib/dates'
import { useDemo } from '@/state/store'
import { vivienda } from '@/state/selectors'
import { DemoBar } from '@/components/shell/DemoBar'
import { useIsDesktop } from '@/lib/useIsDesktop'
import { ScreenRoot } from '@/components/ui/overlay'
import { FotoArte } from '@/components/ui/FotoArte'
import { TipoIcon } from '@/components/bitacora/common'
import { EtapaBadge, FotoViewer } from '@/components/bitacora/Fotos'
import { Avatar, Badge, Logo } from '@/components/ui/primitives'

/** El perfil que Cuscus comparte: sus trabajos como un CV, sin direcciones, nombres de clientes ni precios. */
export function PerfilPublico() {
  const desktop = useIsDesktop()
  const s = useDemo((st) => st)
  const [foto, setFoto] = useState<string | null>(null)
  const yo = s.personas.find((p) => p.id === YO)!
  const mios = s.trabajos.filter((t) => t.hizo.quien === 'yo')
  const porTipo = (Object.keys(TIPOS_TRABAJO) as TipoTrabajo[]).map((k) => ({ k, n: mios.filter((t) => t.tipo === k).length })).filter((x) => x.n)
  const publicos = mios
    .filter((t) => t.publico)
    .map((t) => ({ t, fotos: s.fotos.filter((f) => f.trabajoId === t.id && f.publica && !f.pendiente) }))
    .sort((a, b) => b.t.fecha.localeCompare(a.t.fecha))
  const barrios = new Set(mios.map((t) => vivienda(s, t.viviendaId)?.localidad))

  return (
    <div className="flex h-dvh flex-col">
      {desktop && <DemoBar />}
      <ScreenRoot className="min-h-0 flex-1">
        <div className="h-full overflow-y-auto">
          <div className="border-b border-line bg-surface">
            <div className="mx-auto max-w-4xl px-5 py-3 text-center text-[12.5px] text-muted">
              Así lo ve un cliente cuando Cuscus le comparte el link.{' '}
              <Link to="/app/perfil" className="font-bold text-fg underline underline-offset-2">
                Volver a la app
              </Link>
            </div>
          </div>
          <header className="grafito-dark text-white">
            <div className="mx-auto flex max-w-4xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center">
              <Avatar name={yo.nombre} tone="gas" className="size-24 text-[30px]" />
              <div className="flex-1">
                <p className="text-[12px] font-extrabold tracking-[0.16em] text-gas uppercase">Gasista</p>
                <h1 className="mt-1 font-display text-[44px]">{yo.nombre}</h1>
                <p className="mt-2 flex items-center gap-1.5 text-[15px] text-white/80">
                  <MapPin className="size-4" aria-hidden /> {[...barrios].join(' y ')}, Córdoba
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {yo.matricula ? (
                    <Badge tone="gas">
                      <BadgeCheck className="size-3.5" aria-hidden /> Matriculado Ecogas N° {yo.matricula.numero} · {yo.matricula.categoria}ª categoría
                    </Badge>
                  ) : (
                    <>
                      <Badge tone="gas">Matrícula de Ecogas en trámite (3ª categoría)</Badge>
                      <Badge className="bg-white/10 text-white">
                        <BadgeCheck className="size-3.5" aria-hidden /> Trabajos con trámite firmados por un matriculado
                      </Badge>
                    </>
                  )}
                </div>
              </div>
              <a href={`tel:${yo.telefono?.replace(/\D/g, '')}`} className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-gas px-5 text-[15px] font-bold text-grafito">
                <Phone className="size-4" aria-hidden /> Llamar
              </a>
            </div>
          </header>

          <main className="mx-auto max-w-4xl px-5 py-8">
            <section aria-label="Trabajos por tipo" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div className="rounded-2xl bg-grafito p-4 text-white">
                <p className="font-display text-[34px] tabular text-gas">{mios.length}</p>
                <p className="text-[13px] text-white/75">trabajos registrados</p>
              </div>
              {porTipo.map(({ k, n }) => (
                <div key={k} className="rounded-2xl border border-line bg-surface p-4">
                  <p className="font-display text-[34px] tabular">{n}</p>
                  <p className="text-[13px] text-muted">{TIPOS_TRABAJO[k].corto.toLowerCase()}</p>
                </div>
              ))}
            </section>

            <h2 className="mt-10 font-display text-[26px]">Trabajos</h2>
            <p className="mt-1 text-[14px] text-muted">Los que Cuscus eligió mostrar. Cada uno con sus fotos de antes y después.</p>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {publicos.map(({ t, fotos }) => {
                const v = vivienda(s, t.viviendaId)!
                return (
                  <li key={t.id} className="overflow-hidden rounded-3xl border border-line bg-surface">
                    {fotos.length > 0 && (
                      <div className="grid grid-cols-2 gap-0.5 bg-line">
                        {fotos.slice(0, 2).map((f) => (
                          <button key={f.id} type="button" onClick={() => setFoto(f.id)} aria-label={`${ETAPAS[f.etapa]}: ver foto de ${f.ambiente}`} className="relative aspect-[4/3] cursor-pointer overflow-hidden bg-surface-2">
                            <FotoArte foto={f} decorativa />
                            <span aria-hidden>
                              <EtapaBadge etapa={f.etapa} className="absolute top-2 left-2" />
                            </span>
                          </button>
                        ))}
                        {fotos.length === 1 && <div className="aspect-[4/3] bg-surface-2" />}
                      </div>
                    )}
                    <div className="flex gap-3 p-4">
                      <TipoIcon tipo={t.tipo} />
                      <div>
                        <p className="text-[15px] leading-snug font-bold">{t.titulo}</p>
                        <p className="mt-0.5 text-[13px] text-muted">
                          {TIPOS_TRABAJO[t.tipo].corto} · {fmtMes(t.fecha)} · {v.barrio}, {v.localidad}
                        </p>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>

            <p className="mt-10 flex items-start gap-2 rounded-2xl bg-surface-2 p-4 text-[13px] leading-snug text-muted">
              <EyeOff className="mt-0.5 size-4 shrink-0" aria-hidden />
              Este perfil no muestra direcciones, nombres de clientes ni precios. Solo el barrio y las fotos que el gasista eligió.
            </p>
          </main>
          <footer className="border-t border-line py-6">
            <p className="flex items-center justify-center gap-2 text-[12.5px] text-muted">
              <Logo className="size-5" /> Perfil hecho con Bitácora · prototipo con datos inventados
            </p>
          </footer>
        </div>
        <FotoViewer fotoId={foto} onClose={() => setFoto(null)} publico />
      </ScreenRoot>
      {!desktop && <DemoBar floating />}
    </div>
  )
}
