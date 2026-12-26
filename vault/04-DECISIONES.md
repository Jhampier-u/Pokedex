# Decisiones

Por qué el proyecto está como está. Si vas a cambiar algo de aquí, lee primero
el motivo: casi todas responden a un problema concreto que ya ocurrió.

---

### GraphQL para cargas masivas, con REST como plan B

`graphql.pokeapi.co/v1beta2` trae los stats de los 1025 en una petición
(505 ms) en vez de 1025 peticiones REST. Se usa para stats, flags de legendario
y naturalezas.

Es un endpoint **beta**, así que los stats mantienen una ruta REST de respaldo.
Los otros dos degradan de forma suave: sin flags no se filtran legendarios (y se
avisa), sin naturalezas todas cuentan como neutras.

**Nombres de campo poco obvios**: la relación de naturaleza es
`StatByIncreasedStatId` (sube) y `stat` (baja). No se
adivinan; se sacaron por introspección.

---

### Los datos solo valen si están completos

`state.statAllLoaded` se pone a `true` **solo si la carga fue íntegra**. Antes,
un fallo parcial dejaba huecos en `statIndex` y el filtro hacía desaparecer
Pokémon sin explicar por qué. Con datos incompletos el panel se queda bloqueado
y se ofrece reintentar. Mejor no filtrar que filtrar mal en silencio.

---

### Service worker: network-first para la app, cache-first para los assets

Deliberadamente distinto. `cache-first` en los archivos de la app serviría
código viejo al editar — exactamente el problema que ya nos costó tiempo
durante el desarrollo. Los sprites y las respuestas de la API son inmutables, y
ahí sí cache-first.

---

### Los multiplicadores de objetos están escritos a mano (y es a propósito)

`BATTLE_ITEMS` es una tabla curada. La API describe el efecto en prosa
(*"holder's moves have 1.3× power"*) y **no publica el número**, así que no hay
forma de derivarlo. Está limitado a 6 objetos comunes y marcado en el código y
en el README.

Es el mismo tipo de lista hardcodeada que se eliminó con los legendarios; la
diferencia es que allí la API sí tenía el dato. **Si aparece una fuente mejor,
esto debería salir.**

Lo mismo vale para `CAPTURE_BALLS`, los multiplicadores de Pokéball: la Ultra
Ball dice «Success rate is 2×» en prosa y solo en inglés. Lo que **sí** sale de
la API es la lista de balls, sus sprites, nombres en español y descripciones.

---

### La región tiene un único control: los tabs

Había un `<select>` de REGIÓN **y** tabs de generación haciendo exactamente lo
mismo, sincronizados en ambos sentidos. El select se eliminó y la región vive
en `state.region`, no en el DOM.

El selector de generación se llamaba **ÉPOCA** con opciones «Gen I · Kanto»:
nombres de región en un control que no filtra por región, colocado justo encima
de los tabs de región. Se renombró a **REGLAS** con opciones «Reglas de Gen I».
Los dos ejes son independientes: puedes ver Kanto con reglas de Gen VI.

---

### `applySprite` en vez de `onerror` en línea

El atributo `onerror="this.onerror=null; ..."` evitaba bucles pero impedía el
reintento cuando `refreshSprites` cambiaba el `src`. Resultado: el sprite
animado del 1025 (que no existe en Showdown) se quedaba roto.

`applySprite` controla el fallback con un `dataset`: un reintento por imagen,
sin bucles y sin quedarse a medias.

---

### Semántica de las tablas históricas

En `past_damage_relations` y `past_types`, el campo `generation` indica la
**última** generación en la que esas reglas seguían vigentes. Por eso
`chartForGeneration(g)` busca la primera entrada con `gen >= g`. Además excluye
tipos que aún no existían (Siniestro y Acero desde gen II, Hada desde gen VI).

---

### Métodos de aprendizaje detectados, no listados

La primera versión de los movesets tenía una lista fija de 4 métodos
(nivel/MT/huevo/tutor) y dejaba «Champions» en blanco, porque usa `train`.
También existe `stadium-surfing-pikachu`, entre otros. Ahora se muestran **los
que realmente aparecen**, traduciendo los conocidos. No vuelvas a una lista fija.

---

### Trabajo en rama, no directo sobre `main`

Se creó `fix/bugs-cache-y-datos-pokeapi` para el bloque grande y luego se
fusionó a `main` con fast-forward. Los cambios posteriores fueron a `main` por
petición explícita del usuario.

---

### Un commit por tanda no siempre se puede

Se ofreció trocear el trabajo en un commit por tanda y no fue posible: los
cambios estaban entrelazados dentro de `js/index.js` (`renderAll` toca movesets
y modo generación en las mismas líneas; `effectiveness()` es la base del modo
generación). Trocear requiere staging interactivo por hunks, que no está
disponible aquí. Se hizo un commit con el cuerpo estructurado por bloques.

---

### Rediseño en CSS, sin migrar a framework

`07-REDISENO.md` proponía Svelte pero dejaba la aprobación pendiente. Todo lo
que se pedía cabía en el código actual, así que no se tomó esa decisión por el
usuario: la carcasa vive en `device.css` y la migración sigue siendo posible.

---

### Escalar el dibujo, no la imagen

Subir el tamaño del `<img>` desbordaba a los Pokémon grandes, que ya llenan su
lienzo. Medir el recuadro opaco iguala a todos. Exige `crossorigin="anonymous"`
en la imagen; si falla la medición se queda a escala 1. Hay un tope (×5) para
que los diminutos no salgan como cuatro píxeles enormes.

---

### La animación de arranque no retrasa de más

Enseña el progreso real del catálogo, se salta con un toque y se acorta en la
misma sesión. Una portada fija de varios segundos cansa a la tercera vez.

---

### La caché de sprites no cambia de nombre al subir de versión

El service worker sube `SHELL_CACHE` pero conserva `ASSET_CACHE`: renombrarla
borraría los sprites que el usuario ya tiene para usar sin conexión.

---

### El cajón de la ficha son dos cajas, no una

`.dex-right` solo se desliza y `.ficha-chasis` solo gira. Con un único elemento,
la pestaña que asoma cerrada se deformaba con la perspectiva. Durante el
arrastre se escriben los `transform` a mano y no una variable CSS: heredada,
obligaría a recalcular el estilo de toda la ficha en cada fotograma.

---

### Abrir la ficha añade una entrada al historial

Es la excepción a «replaceState y no push». En un móvil, «atrás» con un panel
abierto tiene que cerrarlo, no sacarte de la app. La entrada de debajo se marca
con `bajoFicha` para distinguir «atrás» de seguir un enlace `#/pokemon/N`, que
también dispara `popstate`.

---

### DATOS fija en monitores anchos

Desde 1600 px `showPanel` deja DATOS a la izquierda y las teclas cambian solo la
derecha. Se reutilizan los mismos paneles: ni datos ni render duplicados.
