# AppCus · Bitácora para gasistas (prototipo)

Prototipo **descartable** de una app web para que un gasista lleve la **bitácora de cada vivienda o local**: todo lo que se
hizo desde la instalación original, con fotos de antes y después, materiales, planos, quién lo hizo, quién firmó y quién
era el dueño, el inquilino o la inmobiliaria en cada momento. Se armó para mostrárselo a Cuscus (gasista, Villa María)
antes de elegir el stack definitivo. "Bitácora" es un nombre de trabajo.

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
| `/app/nuevo` | Registrar un trabajo, también de hace años, con su etiqueta de respaldo |
| `/app/presupuesto/:id` | Presupuesto por ítems, con validez en días |
| `/escritorio` | La PC: viviendas, plano grande, historia, informe y la carpeta para Ecogas (fotos por tramo, datos para copiar) |
| `/perfil/cuscus` | El perfil público tipo CV, sin direcciones, nombres de clientes ni precios |
| `/imprimir/...` | Presupuesto e informe de la vivienda para imprimir o guardar en PDF |

Las vistas comparten el estado entre pestañas: con el celular en una pestaña y la PC en otra, todo se actualiza solo.

## Cómo entrar

No hay login real. **Entrar como Cuscus** salta el registro de ejemplo. Lo que cargues sin señal queda marcado y se
"sube" al apagar el interruptor. **Reiniciar** (arriba) vuelve todo al principio.

## Stack

Vite 8 + React 19 + TypeScript + Tailwind CSS 4 + Motion + lucide-react + react-router, sobre la base de `PrototypeSigma`.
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

Vercel con integración Git (cada push a `main` se publica). `vercel.json` manda todas las rutas a `index.html` (SPA) y
agrega `X-Robots-Tag: noindex`; además hay meta robots y `public/robots.txt`.

## Notas

- Licencia a definir: por ahora, todos los derechos reservados.
- Lo de Ecogas (PIG, parcial por fotos, CTT final) sale de un research con fuentes; lo no confirmado lo dice en pantalla.
- Mano de obra de ejemplo: lista del Círculo Argentino de Gasistas y Plomeros (AMBA, junio de 2026), publicada por la prensa.
- Próxima tanda: mapa, calculadora de cañerías con pedido para el corralón, página del propietario e inmobiliaria,
  catastro (subdivisión y unificación), anomalías, avisos, modo "con matrícula" y compartir carpetas.
