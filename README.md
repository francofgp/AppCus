# AppCus · Vitruvio, la bitácora para gasistas (prototipo)

Prototipo **descartable** de una app web para que un gasista lleve la **bitácora de cada vivienda o local**: todo lo que se
hizo desde la instalación original, con fotos de antes y después, materiales, planos, quién lo hizo, quién firmó y quién
era el dueño, el inquilino o la inmobiliaria en cada momento. Se armó para mostrárselo a Cuscus (gasista, Villa María)
antes de elegir el stack definitivo. "Vitruvio" y su logo son provisorios (ver el issue del nombre).

Para la fase real (con server): `GLOSSARY.md`, las decisiones en `docs/adr/` y lo abierto en los issues con label
`fase-real`.

La historia que cuenta la demo, de punta a punta:

> Cuscus llega a Mendoza 1450 y la busca por dirección → ve la historia: instalación de 2016 firmada por otro matriculado
> para el dueño de entonces, rehabilitación en 2021, venta en 2022 y alquiler por inmobiliaria desde 2023 → registra el
> arreglo de hoy sin señal, con fotos por tramo, materiales y la prueba → vuelve la señal y se sube → en la PC arma la
> carpeta para Ecogas → comparte su perfil público.

> Todo es front-end con datos inventados (personas, direcciones con números ficticios, matrículas, trámites y medidores).
> No hay backend ni cuentas, no se conecta con Ecogas y no se guarda nada fuera del navegador (`localStorage`).

## Vistas

| Ruta | Qué es |
|---|---|
| `/` | Portada de la demo: el problema que contó Cuscus, el recorrido sugerido, lo que hay y lo que viene |
| `/app` | La app del celular (en desktop, dentro de un teléfono con el interruptor "Sin señal") |
| `/app/vivienda/:id` | Historia, personas con vigencia y "¿a quién llamo?", ficha técnica y plano con fotos |
| `/app/trabajo/:id` | El trabajo: quién lo hizo y quién firmó, trámite en Ecogas, fotos (cámara real en el celular), materiales y prueba |
| `/app/nuevo` | Registrar un trabajo, también de hace años: vivienda con buscador, tipos propios, fotos, archivos, ambientes y presupuestos |
| `/app/presupuesto/nuevo` | Presupuesto para una vivienda guardada o para una persona sin agendar |
| `/app/presupuesto/:id` | Mano de obra y materiales (Sigas, Fusiogas o genérico), descuento, "el cliente compra los materiales", estado con historial y revisiones |
| `/app/precios` | Mis precios: los de referencia con su fuente y los propios, por ítem o por grupo |
| `/app/fotos` | Fotos de Vitruvio: la carpeta de la app, fuera de la galería, con el estado de subida |
| `/app/viviendas?vista=mapa` | Mapa de trabajos (OpenStreetMap) con filtro por tipo; otros rubros como "Próximamente" |
| `/app/calculadora` | Tramos con largo, diámetro y accesorios → pedido para el corralón en PDF o imagen, o cargado en el trabajo, y el largo de cálculo con las tablas de pérdida de Sigas y Fusiogas |
| `/app/avisos` | Trámites observados, anomalías abiertas, avisos del propietario, presupuestos sin respuesta, revisión anual |
| `/escritorio` | La PC: viviendas, mapa, plano grande, historia, catastro, informe y la carpeta para Ecogas |
| `/perfil/cuscus` | El perfil público tipo CV, sin direcciones, nombres de clientes ni precios |
| `/propietario` | La página simple del propietario o la inmobiliaria: ver, avisar cambios, aprobar pedidos de acceso |
| `/imprimir/...` | Presupuesto (o su lista de materiales sin precios), informe de la vivienda y pedido para imprimir o guardar en PDF |

También: anomalías (detectada → avisada → resuelta, con plazo), catastro (subdivisión y unificación de lotes, con la
historia del lote original), compartir la carpeta (invitar al dueño, pasarla a otro gasista con su aprobación) y el
selector **Hoy / Con matrícula (2027)** en el perfil, que avisa los límites de la 3ª categoría, y **Mis credenciales**
(matrícula, certificados de termofusión, títulos) para adjuntar al trámite.

Las vistas comparten el estado entre pestañas: con el celular en una pestaña y la PC en otra, todo se actualiza solo.

## Cómo entrar

No hay login real. **Entrar como Cuscus** salta el registro de ejemplo; si te registrás, la demo usa el nombre y la
matrícula que elijas (la matrícula de ejemplo es siempre de 3ª). Lo cargado queda en el navegador también al día
siguiente. Lo que cargues sin señal queda marcado y se
"sube" al apagar el interruptor. **Reiniciar** (arriba) vuelve todo al principio.

## Stack

Vite 8 + React 19 + TypeScript + Tailwind CSS 4 + Motion + lucide-react + react-router, sobre la base de `PrototypeSigma`.
Mapa con Leaflet 1.9 y teselas de OpenStreetMap (sin clave).
Tipografía Archivo (variable, con ancho). Las "fotos" de ejemplo y el plano son ilustraciones SVG propias.

## Comandos

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # tsc -b + vite build → dist/
pnpm lint       # oxlint
pnpm preview
```

## Deploy

Vercel, proyecto `appcus` en la cuenta `francofgp`: <https://appcus.vercel.app>. El repo está conectado: cada push a
`main` se publica solo. A mano: `npx vercel@65.16.0 deploy --prod` desde la raíz (la CLI 66.x no arranca en Windows sin
su binario nativo).

El plan Hobby de Vercel es para uso personal y no comercial: alcanza para la demo. Si se vuelve un producto que cobra,
hay que pasar a Pro o mudar el deploy. `vercel.json` manda todas las rutas a `index.html` (SPA) y
agrega `X-Robots-Tag: noindex`; además hay meta robots y `public/robots.txt`.

## Notas

- Licencia a definir: por ahora, todos los derechos reservados.
- Lo de Ecogas (PIG, parcial por fotos, CTT final) sale de un research con fuentes; lo no confirmado lo dice en pantalla.
- Precios de referencia (research del 14/12/2026): mano de obra de la lista del Círculo Argentino de Gasistas y Plomeros
  (AMBA) y de Easy Córdoba; materiales de vendedores de Córdoba o tiendas online; artefactos de cadenas nacionales. Cada
  uno con su fuente en Mis precios. Mercado Libre no se pudo consultar.
- Pérdida por accesorios: Sigas Tabla Nº3 (p. 24-25) y Fusiogas (p. 18). Las marcas dan valores distintos: se usa la de la
  marca; genérico, el mayor de los dos; epoxi, sin tabla.
- El cálculo de diámetros espera la planilla de Excel de Cuscus; hoy el diámetro de cada tramo se elige a mano.
- Compartir carpetas y pedir acceso es un adelanto: la regla real (público/privado, quién es dueño de los datos) se decide después.
