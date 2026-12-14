# Las fotos viven en la carpeta de la app, no en la galería

Las fotos y archivos de un trabajo se guardan en el almacenamiento privado de la app, por vivienda y trabajo, y nunca en la
galería del celular: son cientos de fotos de caños que ensucian la galería personal del gasista y muestran casas de
terceros. Se guardan primero en el celular (ver ADR 0003) y suben a la nube con una cola cuando hay señal, para verlas en la PC.

## Considered Options

- Cámara del sistema: en iOS (web) no deja copia en Fotos, pero en Android algunas marcas guardan su propia copia aunque la
  app pida que no. Solo una cámara dentro de la app lo garantiza. Cuál se usa queda abierto hasta probarlo en el celular
  de Cuscus.

## Consequences

- En una web sin instalar, Safari borra los datos a los 7 días sin uso y no hay subida en segundo plano: si el stack es
  web, la app se instala y sube al abrirse o al volver la señal.
- Las fotos se comprimen en el celular y viajan separadas de sus datos (vivienda, trabajo, etapa, tramo).
