# AGENTS.md · AppCus (Vitruvio)

Prototipo descartable para Cuscus (gasista, Villa María): bitácora de trabajos de gas por vivienda. "Vitruvio" es el nombre
provisorio. Proyecto personal de Giuliano, fuera de Phyros. Ver `README.md` para el qué y las vistas.
Research, decisiones, scripts y capturas: `../Workbench/projects/cuscus/` (`2026-11-prototipo-bitacora/` para las tandas 1 y
2, `2026-12-tanda-3-vitruvio/` para la 3).
Vocabulario del dominio: `GLOSSARY.md`. Decisiones que sobreviven al cambio de stack: `docs/adr/`. Lo abierto para la fase
real (con server): issues con label `fase-real` en GitHub.

## Comandos

- `pnpm dev` · `pnpm build` (incluye `tsc -b`) · `pnpm lint` (oxlint). Antes de commitear: build y lint sin errores ni warnings.
- pnpm, no npm ni yarn. Al agregar dependencias, versiones exactas (`-E`) con al menos 7 días publicadas.
- Recorrido con capturas y axe, con `pnpm dev --port 5192` corriendo: `node shoot.mjs` (tandas 1 y 2) y `node shoot3.mjs`
  (tanda 3), cada uno en la carpeta `scripts/` de su trabajo del Workbench.

## Estructura

- `src/data/`: tipos, catálogo (tipos de trabajo, ambientes, sistemas, accesorios, credenciales), `seed.ts` (todo ficticio;
  el trabajo en curso se fecha relativo a hoy) y `plano.ts` (tramos del plano de ejemplo).
- `src/data/precios.ts` y `src/data/perdidas.ts` se generan con `build-precios.py` y `build-perdidas.py` (en `scripts/` de la
  tanda 3, desde los JSON del research). No se editan a mano: se regeneran.
- `src/state/store.ts`: estado en `localStorage`, sincronizado entre pestañas. `useDemo` cachea el selector por estado:
  los selectores pueden devolver arrays nuevos sin entrar en loop.
- `src/state/selectors.ts`: lecturas (historia, vínculos en una fecha, legajo de Ecogas, búsqueda).
  `src/state/actions.ts`: todo lo que pasa (trabajos, fotos, materiales, trámite, vínculos, sin señal y sincronización).
- Los archivos adjuntos van a IndexedDB (`src/lib/archivos.ts`); en el estado queda solo el nombre, el tipo y el peso.
- `src/components/bitacora/`: piezas del dominio compartidas entre el celular, la PC y el propietario (Historia, Personas,
  FichaTecnica, Fotos, Tramite, TrabajoSheets, Anomalias, Catastro, Compartir, Mapa, Archivos, Credenciales y Selectores:
  vivienda, tipo de trabajo y ambientes). `src/components/ui/`: primitivas, overlay, `FotoArte` y `Plano`.
- `src/screens/app|escritorio`: pantallas; `Portada`, `PerfilPublico`, `Propietario` e `Imprimir` en la raíz de `screens/`.
- El mapa usa Leaflet directo (sin react-leaflet) y teselas de OpenStreetMap con atribución.
- Exportar desde un archivo de componentes solo componentes: helpers y constantes van a `lib/`, `data/` o `state/selectors.ts`
  (si no, oxlint avisa por fast refresh).

## Convenciones

- Colores solo vía tokens de `src/index.css`: grafito + `gas` (amarillo, el único acento; nunca texto blanco encima).
  `plano` (rojo) y `plano-vent` (verde) solo para dibujar el plano. Solo modo claro.
- Títulos con `font-display` (Archivo ancho). Texto en Archivo normal.
- Fechas `AAAA-MM-DD`. Las capas del celular van dentro de `ScreenRoot` (`Sheet`); en la PC se usa `Drawer`.
- La barra de abajo está en todas las pantallas del celular; solo la esconden los formularios de alta (`<Screen alta>`).
- Un tipo de trabajo puede ser propio de la cuenta (`tp-…`): el nombre y si pasa por Ecogas salen de `infoTipo`.
- El respaldo de un trabajo sale de lo adjuntado (fotos, archivos, número de Ecogas); nadie lo elige.
- Un presupuesto enviado o aceptado no se edita: se revisa (`revisarPresupuesto`). Los ítems copian el precio del momento.
- La vivienda es el centro. Las personas se vinculan con `desde`/`hasta`: vender cierra el vínculo, no lo borra.
- Separar siempre "lo hizo" de "firmó": Cuscus todavía no está matriculado (lo estará en 2027, 3ª categoría).
- El perfil público nunca muestra dirección exacta, nombres de clientes, notas de fotos ni precios.
- Nada de backend ni de integración con Ecogas. Todo lo simulado lo dice (badge DEMO, "a confirmar" o toast).
- Textos en español rioplatense. Nada de datos reales de clientes.
