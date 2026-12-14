import type { ReactNode } from 'react'
import { Navigate, useParams, useSearchParams } from 'react-router'
import { Printer } from 'lucide-react'
import { RESPALDOS, ROLES, SISTEMAS, TIPOS_VIVIENDA } from '@/data/catalogo'
import { ARTEFACTOS, YO } from '@/data/seed'
import { addDays, fmtFecha, fmtFechaLarga, today } from '@/lib/dates'
import { formatARS, formatNumber } from '@/lib/utils'
import { useDemo } from '@/state/store'
import { clienteDe, direccionCompleta, infoTipo, legajo, lugarDe, persona, totalesCalculo, totalesPresupuesto, trabajosDe, vinculosDe, vivienda } from '@/state/selectors'
import { matriculaTexto, quienHizo, tipoLabel } from '@/lib/textos'
import { Logo } from '@/components/ui/primitives'

function Hoja({ children, titulo }: { children: ReactNode; titulo: string }) {
  return (
    <div className="min-h-dvh bg-surface-2 py-8 print:bg-white print:py-0">
      <div className="no-print mx-auto mb-4 flex max-w-[210mm] items-center justify-between px-4">
        <p className="text-[13px] text-muted">Vista para imprimir · en el diálogo elegí "Guardar como PDF"</p>
        <button type="button" onClick={() => window.print()} className="flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-grafito px-4 text-[14px] font-bold text-white">
          <Printer className="size-4" aria-hidden /> Imprimir o guardar PDF
        </button>
      </div>
      <article aria-label={titulo} className="mx-auto max-w-[210mm] bg-white px-[16mm] py-[14mm] text-[12.5px] leading-relaxed text-grafito shadow-xl print:shadow-none">
        {children}
        <p className="mt-10 border-t border-line pt-3 text-[10.5px] text-muted">Generado con Vitruvio el {fmtFechaLarga(today())}. Prototipo: todos los datos son de ejemplo.</p>
      </article>
    </div>
  )
}

function Encabezado({ titulo, sub }: { titulo: string; sub: string }) {
  const yo = useDemo((s) => s.personas.find((p) => p.id === YO)!)
  return (
    <header className="flex items-start justify-between gap-6 border-b-2 border-grafito pb-4">
      <div className="flex items-center gap-3">
        <Logo className="size-11" />
        <div>
          <p className="text-[16px] font-extrabold">{yo.nombre} · Gasista</p>
          <p className="text-muted">Villa María, Córdoba · Tel. {yo.telefono}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="font-display text-[20px]">{titulo}</p>
        <p className="text-muted">{sub}</p>
      </div>
    </header>
  )
}

/** `?materiales=1`: solo la lista de materiales, sin precios, para que el cliente los compre donde quiera. */
export function ImprimirPresupuesto() {
  const { id = '' } = useParams()
  const [params] = useSearchParams()
  const soloMateriales = params.get('materiales') === '1'
  const s = useDemo((st) => st)
  const p = s.presupuestos.find((x) => x.id === id)
  if (!p) return <Navigate to="/" replace />
  const t = s.trabajos.find((x) => x.id === p.trabajoId)
  const firmante = persona(s, t?.firmanteId)
  const tot = totalesPresupuesto(p)
  const numero = `N° ${p.numero}${p.revision > 1 ? ` (rev. ${p.revision})` : ''}`
  const grupo = (tipo: 'mano' | 'material', titulo: string, conPrecio: boolean) => {
    const items = p.items.filter((i) => i.tipo === tipo)
    if (!items.length) return null
    return (
      <>
        <tr>
          <td colSpan={4} className="pt-4 pb-1 text-[11px] font-extrabold tracking-[0.1em] text-muted uppercase">
            {titulo}
          </td>
        </tr>
        {items.map((it, i) => (
          <tr key={`${it.desc}-${i}`} className="border-b border-line">
            <td className="py-1.5">{it.desc}</td>
            <td className="py-1.5 text-right tabular">
              {it.cant} {it.unidad}
            </td>
            <td className="py-1.5 text-right tabular">{conPrecio && formatARS(it.precio)}</td>
            <td className="py-1.5 text-right font-semibold tabular">{conPrecio && formatARS(it.cant * it.precio)}</td>
          </tr>
        ))}
      </>
    )
  }
  const titulo = soloMateriales ? `Materiales · presupuesto ${numero}` : `Presupuesto ${numero}`
  return (
    <Hoja titulo={titulo}>
      <Encabezado titulo={soloMateriales ? 'Lista de materiales' : `Presupuesto ${numero}`} sub={soloMateriales ? `Para el presupuesto ${numero} · ${fmtFecha(p.fecha)}` : `${fmtFecha(p.fecha)} · válido hasta ${fmtFecha(addDays(p.fecha, p.validezDias))}`} />
      <section className="mt-5 grid grid-cols-2 gap-4">
        <div>
          <p className="text-[11px] font-extrabold tracking-[0.1em] text-muted uppercase">Cliente</p>
          <p className="font-semibold">{clienteDe(s, p)}</p>
        </div>
        <div>
          <p className="text-[11px] font-extrabold tracking-[0.1em] text-muted uppercase">Dirección</p>
          <p className="font-semibold">{lugarDe(s, p)}</p>
        </div>
      </section>
      <h1 className="mt-5 text-[16px] font-extrabold">{p.titulo}</h1>
      <table className="mt-2 w-full border-collapse">
        <thead>
          <tr className="border-b-2 border-grafito text-left text-[11px] tracking-[0.06em] uppercase">
            <th className="py-1.5 font-extrabold">Ítem</th>
            <th className="py-1.5 text-right font-extrabold">Cant.</th>
            <th className="py-1.5 text-right font-extrabold">{!soloMateriales && 'Unitario'}</th>
            <th className="py-1.5 text-right font-extrabold">{!soloMateriales && 'Subtotal'}</th>
          </tr>
        </thead>
        <tbody>
          {!soloMateriales && grupo('mano', 'Mano de obra', true)}
          {grupo('material', soloMateriales ? `Materiales · ${p.sistema}` : p.clienteCompraMateriales ? 'Materiales (los compra el cliente)' : `Materiales · ${p.sistema}`, !soloMateriales && !p.clienteCompraMateriales)}
        </tbody>
        {!soloMateriales && (
          <tfoot>
            <tr>
              <td colSpan={3} className="pt-4 text-right">Mano de obra</td>
              <td className="pt-4 text-right tabular">{formatARS(tot.mano)}</td>
            </tr>
            <tr>
              <td colSpan={3} className="text-right">Materiales</td>
              <td className="text-right tabular">{p.clienteCompraMateriales ? 'a cargo del cliente' : formatARS(tot.materiales)}</td>
            </tr>
            {p.descuento && (
              <tr>
                <td colSpan={3} className="text-right">Descuento{p.descuento.modo === '%' ? ` (${p.descuento.valor} %)` : ''}</td>
                <td className="text-right tabular">− {formatARS(tot.descuento)}</td>
              </tr>
            )}
            <tr>
              <td colSpan={3} className="pt-2 text-right text-[14px] font-bold">
                Total
              </td>
              <td className="pt-2 text-right text-[16px] font-extrabold tabular">{formatARS(tot.total)}</td>
            </tr>
          </tfoot>
        )}
      </table>
      <ul className="mt-6 list-disc space-y-1 pl-5 text-[11.5px] text-muted">
        {soloMateriales ? (
          <li>Lista para pedir cotización en el corralón o la tienda que prefieras. Accesorios {SISTEMAS[p.sistema].texto.toLowerCase()}.</li>
        ) : (
          <>
            <li>Validez: {p.validezDias} días desde la fecha.</li>
            {firmante && <li>El trámite ante Ecogas lo firma {firmante.nombre} ({matriculaTexto(firmante)}).</li>}
            <li>Precios de referencia de ejemplo (diciembre de 2026).</li>
          </>
        )}
      </ul>
    </Hoja>
  )
}

/** Pedido para el corralón: sin precios, para pedir cotización. */
export function ImprimirPedido() {
  const { id = '' } = useParams()
  const c = useDemo((s) => s.calculos.find((x) => x.id === id))
  if (!c) return <Navigate to="/" replace />
  const { canios, accesorios } = totalesCalculo(c)
  const tabla = (titulo: string, filas: typeof canios) =>
    filas.length > 0 && (
      <>
        <h2 className="mt-6 text-[14px] font-extrabold">{titulo}</h2>
        <table className="mt-1 w-full border-collapse">
          <tbody>
            {filas.map((f) => (
              <tr key={f.desc} className="border-b border-line">
                <td className="py-2 text-[14px]">{f.desc}</td>
                <td className="py-2 text-right text-[14px] font-bold tabular">
                  {String(f.cant).replace('.', ',')} {f.unidad}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </>
    )
  return (
    <Hoja titulo="Pedido de materiales">
      <Encabezado titulo="Pedido de materiales" sub={`${fmtFecha(c.fecha)} · sistema ${c.sistema}`} />
      <p className="mt-5 text-[15px] font-bold">{c.titulo}</p>
      <p className="text-muted">
        {c.tramos.length} tramo{c.tramos.length > 1 ? 's' : ''}: {c.tramos.map((t) => `${t.letra} (${String(t.largo).replace('.', ',')} m, ${t.diametro})`).join(' · ')}
      </p>
      {tabla('Cañería', canios)}
      {tabla('Accesorios', accesorios)}
      <p className="mt-6 text-[11.5px] text-muted">Pedido sin precios, para cotizar. Cálculo de ejemplo: los diámetros los define la planilla del gasista.</p>
    </Hoja>
  )
}

export function ImprimirVivienda() {
  const { id = '' } = useParams()
  const s = useDemo((st) => st)
  const v = vivienda(s, id)
  if (!v) return <Navigate to="/" replace />
  const trabajos = trabajosDe(s, v.id)
  const { aprobados } = legajo(s, v.id)
  const artefactos = ARTEFACTOS.filter((a) => a.viviendaId === v.id && a.estado !== 'retirado')
  const prueba = trabajos.find((t) => t.prueba)
  const vinculos = vinculosDe(s.vinculos, v.id)
  const th = 'py-1.5 text-left text-[11px] font-extrabold tracking-[0.06em] uppercase'
  return (
    <Hoja titulo="Informe de la vivienda">
      <Encabezado titulo="Informe de la instalación de gas" sub={direccionCompleta(v)} />
      <section className="mt-5 grid grid-cols-3 gap-4">
        {[
          ['Tipo', `${TIPOS_VIVIENDA[v.tipo]} · ${v.barrio}`],
          ['Medidor', v.medidor ? `${v.medidor.numero} · ${v.medidor.ubicacion}` : 'Sin cargar'],
          ['Nomenclatura catastral', v.nomenclatura ?? 'Sin cargar'],
        ].map(([l, val]) => (
          <div key={l}>
            <p className="text-[11px] font-extrabold tracking-[0.1em] text-muted uppercase">{l}</p>
            <p className="font-semibold">{val}</p>
          </div>
        ))}
      </section>

      {aprobados.length > 0 && (
        <section className="mt-5 rounded-lg border border-gas-deep/40 bg-gas-soft/50 p-3">
          <p className="text-[11px] font-extrabold tracking-[0.1em] uppercase">En el legajo de Ecogas</p>
          {aprobados.map((a) => (
            <p key={a.trabajo.id}>
              <b>{a.paso.numero}</b> del {fmtFecha(a.paso.fecha ?? a.trabajo.fecha)} ({infoTipo(a.trabajo.tipo).corto.toLowerCase()}). Firmó {a.firmante?.nombre} ({matriculaTexto(a.firmante)})
              {a.duenoEntonces && `, para ${a.duenoEntonces.nombre}, el dueño de entonces`}.
            </p>
          ))}
        </section>
      )}

      <h2 className="mt-6 text-[14px] font-extrabold">Artefactos instalados</h2>
      <table className="mt-1 w-full border-collapse">
        <thead>
          <tr className="border-b-2 border-grafito">
            <th className={th}>Artefacto</th>
            <th className={th}>Marca</th>
            <th className={th}>Ambiente</th>
            <th className={`${th} text-right`}>kcal/h</th>
          </tr>
        </thead>
        <tbody>
          {artefactos.map((a) => (
            <tr key={a.id} className="border-b border-line">
              <td className="py-1.5">{a.tipo}</td>
              <td className="py-1.5">{a.marca}</td>
              <td className="py-1.5">{a.ambiente}</td>
              <td className="py-1.5 text-right tabular">{formatNumber(a.potencia)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {prueba?.prueba && (
        <p className="mt-2">
          <b>Última prueba de hermeticidad:</b> {prueba.prueba.presion} durante {prueba.prueba.minutos} min, {prueba.prueba.resultado === 'ok' ? 'sin caída' : 'con caída'} ({fmtFecha(prueba.prueba.fecha)}).
        </p>
      )}

      <h2 className="mt-6 text-[14px] font-extrabold">Historia de trabajos</h2>
      <table className="mt-1 w-full border-collapse">
        <thead>
          <tr className="border-b-2 border-grafito">
            <th className={th}>Fecha</th>
            <th className={th}>Trabajo</th>
            <th className={th}>Lo hizo / firmó</th>
            <th className={th}>Respaldo</th>
          </tr>
        </thead>
        <tbody>
          {trabajos.map((t) => (
            <tr key={t.id} className="border-b border-line align-top">
              <td className="py-1.5 whitespace-nowrap">{fmtFecha(t.fecha)}</td>
              <td className="py-1.5">
                <b>{t.titulo}</b>
                <span className="block text-muted">{tipoLabel(t)}</span>
              </td>
              <td className="py-1.5">
                {quienHizo(t)}
                {t.firmanteId && <span className="block text-muted">Firmó {persona(s, t.firmanteId)?.nombre}</span>}
              </td>
              <td className="py-1.5">
                {RESPALDOS[t.respaldo].label}
                {t.tramite?.filter((p) => p.numero).map((p) => (
                  <span key={p.id} className="block text-muted">
                    {p.numero}
                  </span>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 className="mt-6 text-[14px] font-extrabold">Personas vinculadas</h2>
      <ul className="mt-1 space-y-0.5">
        {vinculos.map((l) => (
          <li key={l.id}>
            {ROLES[l.rol]}: <b>{persona(s, l.personaId)?.nombre}</b> · {fmtFecha(l.desde)} – {l.hasta ? fmtFecha(l.hasta) : 'hoy'}
          </li>
        ))}
      </ul>
    </Hoja>
  )
}
