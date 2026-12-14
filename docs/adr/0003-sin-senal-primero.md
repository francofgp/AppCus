# Sin señal primero

Todo lo que el gasista hace en el celular (registrar un trabajo, sacar fotos, cargar materiales, presupuestar) funciona
sin conexión y se guarda en el dispositivo; cuando vuelve la señal se sincroniza solo y se ve en la PC. En sótanos,
nichos de medidores y obras de Villa María la señal falla seguido, y un formulario que se pierde no se vuelve a llenar.

## Consequences

- Cada cambio queda marcado como pendiente de sincronizar hasta que el servidor lo confirma, y la interfaz lo muestra.
- El servidor tiene que aceptar cambios que llegan tarde y fuera de orden (identificadores generados en el dispositivo,
  conflictos resueltos con una regla explícita).
- Pesa en la elección del stack: descarta las opciones que solo funcionan online.
