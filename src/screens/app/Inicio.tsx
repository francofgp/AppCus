import { Link, useNavigate } from 'react-router'
import { Bell, Calculator, ChevronRight, MapPinned, Plus, Receipt, Search } from 'lucide-react'
import { ESTADOS_PRESUPUESTO } from '@/data/catalogo'
import { fmtRelativa } from '@/lib/dates'
import { formatARS } from '@/lib/utils'
import { useDemo } from '@/state/store'
import { avisos, clienteDe, direccionCompleta, presupuestosVigentes, totalesPresupuesto, vivienda } from '@/state/selectors'
import { YO } from '@/data/seed'
import { SignalChip } from '@/components/app/layout'
import { PendienteBadge, TipoIcon, TramiteResumen } from '@/components/bitacora/common'
import { Badge, Card, SectionTitle, Wordmark } from '@/components/ui/primitives'

export function Inicio() {
  const navigate = useNavigate()
  const s = useDemo((st) => st)
  const enCurso = s.trabajos.filter((t) => t.estado === 'en_curso')
  const recientes = [...s.trabajos].filter((t) => t.hizo.quien === 'yo' && t.estado === 'terminado').sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 4)
  const sinRespuesta = presupuestosVigentes(s).filter((p) => p.estado === 'enviado')
  const nAvisos = avisos(s).length

  return (
    <div className="px-4 pt-[calc(var(--sat,0px)+12px)]">
      <div className="flex items-center justify-between gap-2">
        <Wordmark compact />
        <div className="flex items-center gap-1.5">
          <Link to="/app/avisos" className="relative grid size-9 shrink-0 place-items-center rounded-full border border-line bg-surface">
            <Bell className="size-4" aria-hidden />
            <span className="sr-only">Avisos </span>
            {nAvisos > 0 && <span className="absolute -top-1 -right-1 grid min-w-5 place-items-center rounded-full bg-danger px-1 text-[10.5px] font-extrabold text-white">{nAvisos}</span>}
          </Link>
          <SignalChip />
        </div>
      </div>

      <h1 className="mt-6 font-display text-[28px]">Hola, {s.personas.find((p) => p.id === YO)?.nombre ?? 'Cuscus'}</h1>
      <p className="mt-1 text-[14px] text-muted">
        {enCurso.length ? `Tenés ${enCurso.length} trabajo en curso.` : 'No tenés trabajos en curso.'} {s.viviendas.length} viviendas en tu bitácora.
      </p>

      <form
        role="search"
        className="mt-4"
        onSubmit={(e) => {
          e.preventDefault()
          const q = new FormData(e.currentTarget).get('q')
          navigate(`/app/viviendas?q=${encodeURIComponent(String(q ?? ''))}`)
        }}
      >
        <label className="flex h-13 items-center gap-2.5 rounded-2xl border border-line bg-surface px-3.5 focus-within:border-grafito">
          <Search className="size-5 text-muted" aria-hidden />
          <input name="q" className="h-full flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted/70" placeholder="Buscar por dirección o dueño" aria-label="Buscar vivienda" />
        </label>
      </form>

      {enCurso.length > 0 && (
        <section className="mt-6">
          <SectionTitle>En curso</SectionTitle>
          <div className="flex flex-col gap-2">
            {enCurso.map((t) => {
              const v = vivienda(s, t.viviendaId)!
              return (
                <Link key={t.id} to={`/app/trabajo/${t.id}`} className="block overflow-hidden rounded-3xl bg-grafito text-white press-card">
                  <div className="cinta h-1.5" />
                  <div className="flex gap-3 p-4">
                    <TipoIcon tipo={t.tipo} className="bg-gas" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] leading-snug font-bold">{t.titulo}</p>
                      <p className="mt-0.5 text-[13px] text-white/70">{direccionCompleta(v)}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <TramiteResumen trabajo={t} />
                        {t.pendiente && <PendienteBadge />}
                      </div>
                    </div>
                    <ChevronRight className="size-5 shrink-0 self-center text-white/50" aria-hidden />
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Link to="/app/nuevo" className="flex flex-col gap-2 rounded-3xl border border-line bg-surface p-4 press-card">
          <span className="grid size-10 place-items-center rounded-xl bg-gas text-grafito">
            <Plus className="size-5" aria-hidden />
          </span>
          <span className="text-[14px] font-bold leading-tight">Registrar un trabajo</span>
          <span className="text-[12px] text-muted">De hoy o de hace años</span>
        </Link>
        <Link to="/app/presupuestos" className="flex flex-col gap-2 rounded-3xl border border-line bg-surface p-4 press-card">
          <span className="grid size-10 place-items-center rounded-xl bg-surface-2 text-grafito">
            <Receipt className="size-5" aria-hidden />
          </span>
          <span className="text-[14px] font-bold leading-tight">Presupuestos</span>
          <span className="text-[12px] text-muted">{sinRespuesta.length ? `${sinRespuesta.length} sin respuesta` : 'Al día'}</span>
        </Link>
        <Link to="/app/calculadora" className="flex flex-col gap-2 rounded-3xl border border-line bg-surface p-4 press-card">
          <span className="grid size-10 place-items-center rounded-xl bg-surface-2 text-grafito">
            <Calculator className="size-5" aria-hidden />
          </span>
          <span className="text-[14px] font-bold leading-tight">Calculadora</span>
          <span className="text-[12px] text-muted">Tramos y accesorios → pedido</span>
        </Link>
        <Link to="/app/viviendas?vista=mapa" className="flex flex-col gap-2 rounded-3xl border border-line bg-surface p-4 press-card">
          <span className="grid size-10 place-items-center rounded-xl bg-surface-2 text-grafito">
            <MapPinned className="size-5" aria-hidden />
          </span>
          <span className="text-[14px] font-bold leading-tight">Mapa</span>
          <span className="text-[12px] text-muted">Todos tus trabajos</span>
        </Link>
      </div>

      {sinRespuesta.length > 0 && (
        <section className="mt-6">
          <SectionTitle>Esperando respuesta</SectionTitle>
          {sinRespuesta.map((p) => (
            <Link key={p.id} to={`/app/presupuesto/${p.id}`}>
              <Card className="flex items-center gap-3 p-3 press-card">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-info-soft text-info">
                  <Receipt className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-bold">{p.titulo}</p>
                  <p className="text-[12.5px] text-muted">
                    {clienteDe(s, p)} · enviado {fmtRelativa(p.fecha)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[14px] font-bold tabular">{formatARS(totalesPresupuesto(p).total)}</p>
                  <Badge tone="info">{ESTADOS_PRESUPUESTO[p.estado]}</Badge>
                </div>
              </Card>
            </Link>
          ))}
        </section>
      )}

      <section className="mt-6">
        <SectionTitle action={<Link to="/app/viviendas" className="text-[13px] font-bold text-grafito underline-offset-2 hover:underline">Ver todas</Link>}>Lo último que hiciste</SectionTitle>
        <ul className="flex flex-col divide-y divide-line rounded-3xl border border-line bg-surface">
          {recientes.map((t) => {
            const v = vivienda(s, t.viviendaId)!
            return (
              <li key={t.id}>
                <Link to={`/app/trabajo/${t.id}`} className="flex items-center gap-3 px-3 py-3 press-row first:rounded-t-3xl last:rounded-b-3xl">
                  <TipoIcon tipo={t.tipo} className="size-9" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-bold">{t.titulo}</p>
                    <p className="truncate text-[12.5px] text-muted">
                      {v.direccion} · {fmtRelativa(t.fecha)}
                    </p>
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden />
                </Link>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
