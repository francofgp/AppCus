# Precios de referencia con origen, y precios propios por cuenta

La app trae precios de referencia para mano de obra (lista del Círculo de gasistas), materiales por sistema (Sigas,
Fusiogas, genérico) y artefactos, cada uno con su origen y fecha. Cada gasista puede reemplazarlos por los suyos, ítem por
ítem o ajustando un grupo en porcentaje, y volver al de referencia. Los precios cambian por lugar y por mes; ninguna lista
única sirve, pero empezar con una vacía tampoco.

## Consequences

- Los precios propios son de la cuenta, no globales.
- Un presupuesto copia los precios al momento de hacerse: cambiar la lista después no lo modifica (ver ADR 0005).
