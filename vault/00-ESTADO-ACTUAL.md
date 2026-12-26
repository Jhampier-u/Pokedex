# Estado actual

> **Empieza por aquí.** Este archivo dice dónde está el proyecto ahora mismo y
> qué toca hacer después. Última actualización: **2026-12-26**.

## Situación

| | |
|---|---|
| Rama | `main`, sincronizada con `origin/main` |
| Último trabajo | Ficha como segunda pantalla en móvil y PC a todo el ancho (`git log -1` para el hash) |
| Árbol de trabajo | Limpio, todo pusheado |
| Remoto | https://github.com/Jhampier-u/Pokedex |
| Desplegado | https://jhampier-u.github.io/Pokedex/ (GitHub Pages, verificado) |
| Rediseño | Hecho en CSS sobre el código actual (Tanda 23). La migración a framework de [`07-REDISENO.md`](07-REDISENO.md) sigue sin aprobar |
| Servidor local | `python -m http.server 5599` (ya está en `.claude/launch.json` como `pokedex-static`) |

## Qué se acaba de terminar

**La ficha es la segunda pantalla (Tanda 25).** En móvil y tablet la mitad
derecha espera plegada en el borde: se saca tirando de la pestaña «FICHA», gira
sobre su bisagra y se guarda arrastrando, con ✕, tocando fuera o con «atrás».
El aparato cabe en la ventana sin scroll.

**PC a todo el ancho.** Carcasas moldeadas sobre fondo oscuro, carril del
catálogo (desde 1240 px), dos pantallas de ficha a la vez (desde 1600 px),
hexágono de stats, y diana y nombre japonés en la pantalla principal.

**Dos fallos vistos en un iPhone real (Tanda 24).** El sprite de la ficha tapaba
«Altura», «Peso» y «Exp. base», y la galería de sprites no se podía cerrar
porque la ✕ quedaba bajo la barra de estado. Corregidos y probados con barra de
estado simulada; falta confirmarlo en el teléfono.

**La app es una Pokédex.** Carcasa roja con lente y ledes, pantalla con bisel,
cruceta, contador LCD y teclas azules para las cinco secciones de la ficha.
Arranca con la tapa cerrada, se enciende y se abre. En móvil la navegación es
una barra inferior; en escritorio, el aparato abierto en dos mitades.

**Los sprites llenan la pantalla.** Se mide el dibujo real de cada uno y se
escala, en vez de escalar el lienzo con su margen transparente.

**GraphQL vuelve a funcionar.** El endpoint antiguo había dejado de responder
y con él las naturalezas, los juegos de Nuzlocke y las regionales.

**Instalable**: botón propio, instrucciones para iPhone y Android, iconos
nuevos y atajos.

## Qué toca ahora

1. **Probar el cajón de la ficha en el iPhone** (arrastre, gesto de «atrás») y
   la instalación en Android.
2. **Mirar la fluidez de las animaciones en un dispositivo de verdad**: el
   panel de pruebas pinta ~1 fotograma por segundo y no permite juzgarla.
3. El resto, en [`03-PENDIENTES.md`](03-PENDIENTES.md).

## Antes de tocar nada

1. Levanta el preview: `preview_start` con `{name: "pokedex-static"}`.
2. Lee [`05-VERIFICACION.md`](05-VERIFICACION.md) — hay trampas conocidas que
   te harán perder el tiempo si no las sabes (sobre todo la caché del navegador
   sirviendo JS viejo tras editar).
3. Los cambios se verifican **ejecutando la app**, no leyendo el código. Es la
   forma de trabajo que hemos seguido todo el proyecto y ha encontrado bugs
   reales que la inspección no vio.

## Mapa del vault

| Archivo | Qué contiene |
|---|---|
| `00-ESTADO-ACTUAL.md` | Este archivo: dónde estamos y qué sigue |
| `01-PROYECTO.md` | Qué es la app, arquitectura, dónde está cada cosa |
| `02-HISTORIAL.md` | Todo lo hecho, tanda por tanda, con commits |
| `03-PENDIENTES.md` | Backlog priorizado con estimación y contexto |
| `04-DECISIONES.md` | Decisiones de diseño y por qué se tomaron |
| `05-VERIFICACION.md` | Cómo probar, y las trampas conocidas |
| `06-POKEAPI.md` | Qué da la API, qué usamos y qué queda por explotar |
