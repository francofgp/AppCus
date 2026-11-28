import { useState } from 'react'
import { Gauge, Package, Wind } from 'lucide-react'
import { FotoArte } from '@/components/ui/FotoArte'
import { Sheet } from '@/components/ui/overlay'
import { ARTEFACTOS, VENTILACIONES } from '@/data/seed'
import { fmtFecha } from '@/lib/dates'
import { formatNumber } from '@/lib/utils'
import { useDemo } from '@/state/store'
import { trabajosDe, vivienda } from '@/state/selectors'
import { Badge, SectionTitle } from '@/components/ui/primitives'

const KCAL_POR_M3 = 9300

function Dato({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-2">
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd className="text-right text-[14px] font-semibold">
        {value}
        {hint && <span className="block text-[11.5px] font-normal text-muted">{hint}</span>}
      </dd>
    </div>
  )
}

/** Lo que hay instalado hoy: medidor, artefactos, última prueba y ventilaciones. */
export function FichaTecnica({ viviendaId }: { viviendaId: string }) {
  const v = useDemo((s) => vivienda(s, viviendaId))
  const prueba = useDemo((s) => trabajosDe(s, viviendaId).find((t) => t.prueba))
  const [chapa, setChapa] = useState<string | null>(null)
  if (!v) return null
  const conChapa = ARTEFACTOS.find((a) => a.id === chapa)
  const artefactos = ARTEFACTOS.filter((a) => a.viviendaId === viviendaId)
  const ventilaciones = VENTILACIONES.filter((x) => x.viviendaId === viviendaId)
  const activos = artefactos.filter((a) => a.estado !== 'retirado')
  const kcal = activos.reduce((sum, a) => sum + a.potencia, 0)
  return (
    <div className="flex flex-col gap-5">
      <section>
        <SectionTitle>Medidor y datos</SectionTitle>
        <dl className="divide-y divide-line rounded-2xl border border-line bg-surface px-3">
          <Dato label="Medidor" value={v.medidor?.numero ?? 'Sin cargar'} hint={v.medidor?.ubicacion} />
          <Dato label="Cuenta Ecogas" value={v.cuentaEcogas ?? 'Sin cargar'} />
          {kcal > 0 && <Dato label="Consumo instalado" value={`${formatNumber(kcal)} kcal/h`} hint={`≈ ${(kcal / KCAL_POR_M3).toFixed(1).replace('.', ',')} m³/h`} />}
        </dl>
      </section>

      <section>
        <SectionTitle>Artefactos</SectionTitle>
        {artefactos.length ? (
          <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-surface">
            {artefactos.map((a) => (
              <li key={a.id} className="flex items-center gap-3 px-3 py-2.5">
                {a.chapa ? (
                  <button type="button" onClick={() => setChapa(a.id)} className="h-9 w-12 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-line press-card">
                    <FotoArte foto={{ arte: 'chapa', etapa: 'despues', ambiente: a.ambiente }} decorativa />
                    <span className="sr-only">Ver la chapa de {a.tipo}</span>
                  </button>
                ) : (
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-2 text-grafito-3">
                    <Package className="size-4" aria-hidden />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-bold">{a.tipo}</p>
                  <p className="text-[12.5px] text-muted">
                    {a.marca} · {formatNumber(a.potencia)} kcal/h · {a.ambiente}
                    {a.tiro && ` · tiro ${a.tiro.toLowerCase()}`}
                  </p>
                </div>
                {a.estado === 'retirado' ? <Badge>Retirado</Badge> : a.estado === 'en_instalacion' ? <Badge tone="gas">Instalando</Badge> : <Badge tone="ok">Funciona</Badge>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-dashed border-line px-3 py-4 text-[14px] text-muted">Todavía no cargaste artefactos.</p>
        )}
      </section>

      <section>
        <SectionTitle>Última prueba de hermeticidad</SectionTitle>
        {prueba?.prueba ? (
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ok-soft text-ok">
              <Gauge className="size-5" aria-hidden />
            </span>
            <div className="flex-1">
              <p className="text-[14px] font-bold">
                {prueba.prueba.presion} durante {prueba.prueba.minutos} min · {prueba.prueba.resultado === 'ok' ? 'sin caída' : 'con caída'}
              </p>
              <p className="text-[12.5px] text-muted">
                {fmtFecha(prueba.prueba.fecha)} · {prueba.titulo}
              </p>
            </div>
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-line px-3 py-4 text-[14px] text-muted">Sin pruebas registradas.</p>
        )}
      </section>

      {ventilaciones.length > 0 && (
        <section>
          <SectionTitle>Ventilaciones</SectionTitle>
          <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-surface">
            {ventilaciones.map((x) => (
              <li key={x.id} className="flex items-center gap-3 px-3 py-2.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-ok-soft text-ok">
                  <Wind className="size-4" aria-hidden />
                </span>
                <div>
                  <p className="text-[14px] font-bold">
                    {x.ambiente}: {x.tipo.toLowerCase()}
                  </p>
                  <p className="text-[12.5px] text-muted">{x.medida}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Sheet open={!!conChapa} onClose={() => setChapa(null)} title={conChapa ? `Chapa: ${conChapa.tipo}` : 'Chapa'}>
        {conChapa && (
          <div className="flex flex-col gap-3">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-surface-2">
              <FotoArte foto={{ arte: 'chapa', etapa: 'despues', ambiente: conChapa.ambiente }} etiqueta />
            </div>
            <dl className="divide-y divide-line rounded-2xl border border-line bg-surface px-3">
              <Dato label="Marca" value={conChapa.marca} />
              {conChapa.modelo && <Dato label="Modelo" value={conChapa.modelo} />}
              <Dato label="Potencia" value={`${formatNumber(conChapa.potencia)} kcal/h`} />
              <Dato label="Ambiente" value={conChapa.ambiente} />
            </dl>
            <p className="text-[12.5px] text-muted">En la app de verdad, la foto de la chapa sirve para leer marca, modelo y matrícula de aprobación sin tener que copiarlos.</p>
          </div>
        )}
      </Sheet>
    </div>
  )
}
