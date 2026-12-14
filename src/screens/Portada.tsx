import { Link } from 'react-router'
import { ArrowRight, BadgeCheck, Bell, Calculator, Camera, CheckCircle2, FileCheck2, FolderLock, History, IdCard, KeyRound, LandPlot, Layers, Map, MessageSquareQuote, Monitor, Receipt, Share2, ShieldAlert, Star, Users, WifiOff } from 'lucide-react'
import { DemoBar } from '@/components/shell/DemoBar'
import { useIsDesktop } from '@/lib/useIsDesktop'
import { TourList } from '@/components/shell/tour'
import { ScreenRoot } from '@/components/ui/overlay'
import { Wordmark } from '@/components/ui/primitives'
import { AQuienLlamo } from '@/components/bitacora/Personas'
import { entrar } from '@/state/actions'

const AHORA = [
  { icon: History, title: 'Historia por vivienda', text: 'Todos los trabajos desde la instalación original, aunque los haya hecho otro.' },
  { icon: KeyRound, title: 'Quién era quién', text: 'Dueños, inquilinos e inmobiliarias con fecha. Vender no borra nada.' },
  { icon: Camera, title: 'Fotos que se encuentran', text: 'Antes, durante y después, con ambiente, pared y tramo del plano.' },
  { icon: WifiOff, title: 'Sin señal', text: 'Se carga igual en el sótano; se sube cuando vuelve la señal.' },
  { icon: FileCheck2, title: 'Carpeta para Ecogas', text: 'En la PC: fotos por tramo, plano y datos listos para copiar.' },
  { icon: Receipt, title: 'Presupuestos', text: 'Por ítems, con validez en días, para imprimir o guardar en PDF.' },
  { icon: Share2, title: 'Perfil público', text: 'Un CV online con los trabajos que elijas, sin datos de clientes.' },
  { icon: Monitor, title: 'Celular y PC', text: 'La misma cuenta en los dos: lo que cargás en la obra aparece en la compu.' },
  { icon: Map, title: 'Mapa de trabajos', text: 'Un punto por cada lugar, con filtro por tipo de trabajo.' },
  { icon: Calculator, title: 'Calculadora y pedido', text: 'Tramos y accesorios → lista para el corralón, en PDF o imagen.' },
  { icon: Users, title: 'Propietario e inmobiliaria', text: 'Una página simple para ver lo que se hizo y avisar cambios.' },
  { icon: LandPlot, title: 'Catastro', text: 'Lotes que se dividen o se unen, con la historia del lote original.' },
  { icon: ShieldAlert, title: 'Anomalías', text: 'Detectada → avisada al cliente → resuelta, con plazo.' },
  { icon: Bell, title: 'Avisos', text: 'Trámites observados, anomalías abiertas, revisión anual, matrícula.' },
  { icon: BadgeCheck, title: 'Hoy y con matrícula', text: 'Cómo cambia todo cuando Cuscus tenga su matrícula de 3ª en 2027.' },
  { icon: Share2, title: 'Compartir la carpeta', text: 'Invitar al dueño y pedir permiso para pasarle la historia a otro gasista.' },
  { icon: Receipt, title: 'Presupuestos y precios', text: 'Mano de obra del Círculo, Sigas o Fusiogas, descuento, revisiones y tus propios precios.' },
  { icon: IdCard, title: 'Mis credenciales', text: 'Matrícula y certificados de termofusión, a mano para el trámite.' },
  { icon: FolderLock, title: 'Fotos fuera de la galería', text: 'Quedan en la carpeta de la app y se suben solas cuando hay señal.' },
]

const FUTURO = [
  { icon: Layers, title: 'Historia compartida', text: 'Que el próximo gasista vea lo que se hizo, con permiso del dueño. Regla a definir.' },
  { icon: Star, title: 'Otros rubros', text: 'Electricidad, agua y cloacas, con la misma bitácora.' },
  { icon: Calculator, title: 'Tu planilla de cañerías', text: 'Con el largo de cálculo de cada tramo (ya sale de los manuales de Sigas y Fusiogas), el diámetro se calcula solo.' },
  { icon: MessageSquareQuote, title: 'Reseñas', text: 'Opiniones de clientes en el perfil, cuando se puedan verificar.' },
]

function Grid({ items, tone }: { items: typeof AHORA; tone: 'gas' | 'muted' }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(({ icon: Icon, title, text }) => (
        <li key={title} className="rounded-3xl border border-line bg-surface p-4">
          <span className={tone === 'gas' ? 'grid size-10 place-items-center rounded-xl bg-gas text-grafito' : 'grid size-10 place-items-center rounded-xl bg-surface-2 text-grafito-3'}>
            <Icon className="size-5" aria-hidden />
          </span>
          <p className="mt-3 text-[15px] font-bold">{title}</p>
          <p className="mt-1 text-[13.5px] leading-snug text-muted">{text}</p>
        </li>
      ))}
    </ul>
  )
}

export function Portada() {
  const desktop = useIsDesktop()
  return (
    <div className="flex h-dvh flex-col">
      {desktop && <DemoBar />}
      <ScreenRoot className="min-h-0 flex-1">
        <div className="h-full overflow-y-auto">
          <section className="relative overflow-hidden border-b border-line">
            <div className="cinta absolute inset-x-0 top-0 h-2" />
            <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-14 pb-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
              <div>
                <Wordmark />
                <h1 className="mt-8 font-display text-[44px] text-balance sm:text-[58px]">
                  La historia de cada instalación de gas, <span className="bg-gas px-2 box-decoration-clone">vivienda por vivienda.</span>
                </h1>
                <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-grafito-3">
                  Prototipo para Cuscus. Fotos de antes y después, materiales, planos, quién era el dueño y quién firmó. En el celular en la obra, y en la PC para subir a Ecogas.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link to="/app" onClick={() => entrar('gasista')} className="flex h-13 items-center gap-2 rounded-2xl bg-grafito px-5 text-[15px] font-bold text-white">
                    Abrir la app <ArrowRight className="size-5" aria-hidden />
                  </Link>
                  <Link to="/escritorio?v=v-mendoza" className="flex h-13 items-center gap-2 rounded-2xl border border-line bg-surface px-5 text-[15px] font-bold">
                    <Monitor className="size-5" aria-hidden /> Verla en la PC
                  </Link>
                </div>
                <p className="mt-4 text-[13px] text-muted">Todo es de ejemplo: personas, direcciones y números de trámite son inventados. No se guarda nada fuera de este navegador.</p>
              </div>
              <div className="relative">
                <p className="mb-2 px-1 text-[12px] font-extrabold tracking-[0.12em] text-muted uppercase">Mendoza 1450 · ¿a quién llamo?</p>
                <AQuienLlamo viviendaId="v-mendoza" className="shadow-[0_30px_60px_-30px_rgb(31_29_26/0.45)]" />
              </div>
            </div>
          </section>

          <section className="border-b border-line bg-surface">
            <div className="mx-auto max-w-6xl px-5 py-12">
              <p className="text-[12px] font-extrabold tracking-[0.14em] text-gas-deep uppercase">Lo que contó Cuscus</p>
              <blockquote className="mt-3 max-w-3xl text-[20px] leading-snug font-semibold text-balance">
                “Para hacer una nueva instalación o rehabilitación se ponen los datos del propietario, pero si la casa se vende, esos datos siguen vinculados. No solo el propietario: también el matriculado que aprobó los planos.”
              </blockquote>
              <div className="mt-8 grid gap-3 md:grid-cols-3">
                {[
                  ['La cuenta de Ecogas', 'Cambia de titular con un trámite cuando se vende o se alquila.'],
                  ['El legajo técnico', 'Planos y trámites firmados por el dueño y el matriculado de ese momento. No se transfiere: queda con esos nombres.'],
                  ['El mantenimiento', 'Le toca al usuario de hoy, que es quien llama al gasista.'],
                ].map(([t, x]) => (
                  <div key={t} className="rounded-3xl border border-line bg-bg p-4">
                    <p className="text-[15px] font-bold">{t}</p>
                    <p className="mt-1 text-[13.5px] leading-snug text-muted">{x}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 max-w-3xl text-[14px] text-grafito-3">
                Por eso Vitruvio guarda a cada persona con su fecha de inicio y de fin, y cada trabajo recuerda quién era quién ese día.
              </p>
            </div>
          </section>

          <section className="mx-auto grid max-w-6xl gap-10 px-5 py-12 lg:grid-cols-[1fr_1.2fr]">
            <div>
              <h2 className="font-display text-[30px]">Recorrido de 3 minutos</h2>
              <p className="mt-2 text-[15px] text-muted">Seguí los pasos en orden. Los que dicen "simular" hacen algo por vos, como cortar la señal.</p>
              <p className="mt-4 flex items-center gap-2 text-[13.5px] text-muted">
                <CheckCircle2 className="size-4 text-ok" aria-hidden /> Abrí el celular y la PC en dos pestañas: se actualizan solas.
              </p>
            </div>
            <div className="rounded-3xl border border-line bg-surface-2/60 p-2">
              <TourList />
            </div>
          </section>

          <section className="mx-auto max-w-6xl px-5 pb-12">
            <h2 className="font-display text-[26px]">En esta versión</h2>
            <div className="mt-4">
              <Grid items={AHORA} tone="gas" />
            </div>
            <h2 className="mt-10 font-display text-[26px]">Ideas a futuro</h2>
            <div className="mt-4">
              <Grid items={FUTURO} tone="muted" />
            </div>
          </section>

          <footer className="border-t border-line py-8">
            <p className="text-center text-[12.5px] text-muted">Vitruvio · prototipo descartable · nombre y logo provisorios</p>
          </footer>
        </div>
      </ScreenRoot>
      {!desktop && <DemoBar floating />}
    </div>
  )
}
