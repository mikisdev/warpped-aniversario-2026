# Nuestro Wrapped

Web sorpresa de aniversario, estilo «Spotify Wrapped», con los recuerdos del año de una pareja. Se ve en el móvil como una sucesión de pantallas tipo stories y termina con un test cuyo premio es una cena.

## Objetivo

- Experiencia emocional y vistosa, pensada para abrirse en el móvil.
- Un solo destinatario (la pareja). No es un producto: prima el detalle y el impacto sobre la escalabilidad.
- Todo el contenido personal se edita en los ficheros de `src/app/constants/` (uno por pantalla).

## Stack

- Angular 19 (`^19.0.0`).
- Change detection con zone.js (`provideZoneChangeDetection({ eventCoalescing: true })`).
- TypeScript estricto y `strictTemplates`.
- Sin librerías externas: animaciones con CSS, SVG y un `<canvas>` propio.
- Sin router, sin backend ni llamadas a APIs.

## Cómo ejecutar

```
npm install
npm start          # http://localhost:4200
npm run build      # salida en dist/
```

`npm run build` compila sin errores ni warnings. La app no se ha probado visualmente en un móvil real ni se ha lanzado `ng test`.

## Estructura

```
public/
  favicon.ico
  audio/super-estrella.mp3   # (a añadir por el usuario) audio de fondo
  img/                       # fotos usadas ahora (p. ej. viaje-corunia.jpg); NO subir a repos públicos
  fotos/recuerdos/           # (a añadir por el usuario) 01.jpg, 02.jpg… de la galería; NO subir a repos públicos
src/
  index.html                 # lang="es", viewport-fit=cover, theme-color
  main.ts                    # bootstrapApplication(App, appConfig)
  styles.css                 # TODO el CSS (global); empieza con el KIT MIXTAPE
  app/
    app.config.ts
    app.ts / app.html        # shell: inicio, navegación, fondos, barras, slides, contador
    app.spec.ts              # pruebas del candado
    data.ts                  # AGREGADOR: exporta D, QUIZ y PALETTES a partir de constants/
    fx.ts                    # <app-fx>: canvas solo para el confeti (burst) y calentar() de sprites
    preload.ts               # Precarga de inicio: imágenes (decode), fuentes y sprites; progreso 0..1
    quiz.ts                  # <app-quiz>: test final
    constants/               # FUENTE DE VERDAD de los textos y datos
      tipos.ts               # interfaces compartidas (no tocar)
      portada.constants.ts   # pantalla 0
      canciones.constants.ts # pantalla 1
      viajes.constants.ts    # pantalla 2
      recuerdos.constants.ts # pantalla 3 (galería de recuerdos)
      km.constants.ts        # pantalla 4
      carrera.constants.ts   # pantalla 5 (carrera destacada)
      tiktok.constants.ts    # pantalla 6
      test.constants.ts      # pantalla 7
      regalo.constants.ts    # pantalla 8
```

Los ficheros antiguos `app.component.*`, `styles.scss` y `app.routes.ts` se eliminaron. `angular.json` apunta a `src/styles.css`.

## Pantallas (índice → contenido)

| # | Pantalla | Notas |
|---|----------|-------|
| – | Inicio «Preparando recuerdos…» → «Toca para empezar» | Botón `.start` a pantalla completa. Mientras `started()` sea `false` se muestra encima de todo. Primero precarga con barra de cinta; al terminar se habilita el toque, que desbloquea el audio |
| 0 | Portada | «Mixtape visual»: nombres y año en título gigante, pegatinas, vinilo que gira, garabatos, grano y trama de puntos |
| 1 | Canciones del año | Página de revista con recortes: tarjeta «Reproduciendo» con la nº 1 como portada (carátula recortada, vinilo, cinta, pegatina de estrella) y tracklist de las otras 4 con números enormes en contorno |
| 2 | Viajes | Mapa de collage en cuaderno de viaje: contorno recortado en papel, ruta a rotulador con flechas, pines-pegatina numerados y polaroids con cinta |
| 3 | Galería de recuerdos | Dos tiempos: texto de suspense («Estos viajes tienen todos recuerdos increíbles») y, después, fotos verticales tipo polaroid que se lanzan una a una y forman un montón desordenado, con sello final y marquee con los lugares. `RI = 3` |
| 4 | Kilómetros corridos juntos | Dorsal / marcador gigante: número en contorno que se llena de abajo arriba, pegatina «km», pista oval y huellas de zapatilla |
| 5 | Carrera destacada | Dos tiempos: texto de suspense palabra a palabra y, después, postal de la Media Maratón de Sevilla con nuestra foto, sello postal, matasellos y pegatinas con los datos. `CI = 5` |
| 6 | Racha de TikTok | Glitch de vídeo vertical: número con canales cian/rosa, scanlines y cuadrícula de 365 días como píxeles de colores |
| 7 | Test («¿Cuánto nos conocemos?») | Concurso de revista: opciones-pegatina con sombra dura, progreso tipo cinta y sello «CASI» al fallar. `QI = 7`. Bloquea el avance hasta acertar todo |
| 8 | Regalo desbloqueado | Entrada de concierto impresa: ticket que sale de una ranura, destello holográfico, sello «Canjeable», cintas de marquee y confeti. `GI = 8`. Botón «Volver a verlo» |

### Detalle por pantalla

- **Inicio (precarga)**: `App.precarga` (`Precarga` de `preload.ts`) arranca en `ngOnInit`. Recoge las URLs de `RECUERDOS.fotos[].src`, `CARRERA.foto` y `VIAJES.mapa.paradas[].foto` (solo las definidas, sin duplicados), hace `new Image()` + `await img.decode()` con catch (un fallo no bloquea) en `Promise.allSettled`, espera `document.fonts.ready` y llama a `Fx.calentar()` (prerenderiza los sprites del confeti). `progreso` es un signal 0..1 y `listo` otro. Límites: `PORTADA.timeoutMs` (10 s, al vencer se da por lista) y `PORTADA.minMs` (800 ms mínimo visible). Mientras carga, `.start.ld` muestra `PORTADA.textoCargando`, el porcentaje en `.outline` (`.ld-pct`) y una barra de cinta (`.ld-tape` > `.ld-fill`, solo `scaleX`); tiene `aria-busy`, `pointer-events: none` y el clic se ignora. Al estar listo (`.ld-ready`) el texto pasa a `PORTADA.textoInicio` con `.pop` y se reactiva el latido del icono. `role="progressbar"` con `aria-valuenow`; el texto de estado lleva `aria-live="polite"`. Con `prefers-reduced-motion` no hay transición de barra ni latido. La barra de carga usa las custom properties de la paleta (`vars(n)`): el botón `.ld` lleva `[style]="vars(0)"` (paleta de la portada), relleno `--m1`→`--m3`, pista `--paper` translúcida, borde `--ink` con anillo `--paper` y `--hard-shadow`, porcentaje con `--outline-color: var(--m3)` y texto en `--paper`; sin colores fijos en las clases `ld-`, así que al cambiar la paleta en `portada.constants.ts` la barra se actualiza sola. Tras la precarga se montan las imágenes ocultas en `.ld-cache` (`visibility: hidden`, sin `display: none`) para que la decodificación ya esté hecha cuando se muestren en su pantalla.
- **Inicio**: `start()` marca `started`, crea un `Audio` con `CANCIONES.audio` en bucle y volumen `CANCIONES.volumen`. Si falta el MP3 o el navegador lo bloquea, la app sigue sin sonido y sin errores. `onKey` ignora el teclado hasta que `started()` sea `true`. Con `audio: ''` no se reproduce nada.
- **Portada**: título gigante con entrada `.pop`, garabatos (`.scribble`), pegatinas (`.sticker`), vinilo (`.vinyl`), marquee y parallax con puntero o giroscopio (`--px`/`--py`).
- **Canciones**: la nº 1 va en una tarjeta oscura (`#121212`) con carátula recortada (borde irregular con `clip-path`, rotación ligera y sombra dura) con trama de puntos, vinilo que gira lento por detrás, cinta `.tape`, pegatina de estrella «Súper estrella» en verde `#1ed760` que gira a saltos (`steps(12)`), barra de progreso en bucle, controles-sticker decorativos y marquee con el título. Las 4 siguientes van en filas con el número (2-5) en contorno (`.outline`), miniatura recortada de 44 px y entrada `.pop` alterna. Los tiempos y controles son decorativos y no están en las constantes. Las carátulas son degradados con emoji (`e` de la canción, o `CANCIONES.emojiPorDefecto` en la nº 1 y `CANCIONES.emojis[0]` en la lista), no portadas reales.
- **Viajes**: las coordenadas se calculan desde `lon`/`lat` reales con una proyección simple (`viewBox 0 0 270 215`). Ruta: **Cáceres (origen) → Islantilla → A Coruña → Lisboa → Granada**. El contorno son tres capas SVG con el mismo `d` (sombra dura, relleno con borde blanco y trama de puntos). Cada tramo (halo blanco + trazo de rotulador) se dibuja con `stroke-dashoffset` (`pathLength="1"`), dura 1,2 s y arranca 1,5 s después del anterior, con una flecha de dirección (`mapa.flechas`, calculada en `viajes.constants.ts`). Pines-pegatina numerados y polaroids con `.tape` aparecen cuando llega la línea (`--d` calculado por posición). Los polaroids son una cuadrícula de 4 columnas; si la parada tiene `foto` se muestra la imagen y si no el emoji. Marquee girado con las ciudades en orden de ruta. El contorno es aproximado.
- **Galería de recuerdos** (`RI = 3`): comparte con la carrera el mecanismo de fase en `app.ts` (`startFase(ms, alEmpezarFase2?)`) y un único `clearFase()` que cancela el `setTimeout` de la intro y el `setInterval` de las fotos (se llama al salir de la pantalla y en `ngOnDestroy`). `go(RI)` pone `mostradas = 0` y `fase = 1`; al pasar a la fase 2 `lanzarFotos()` sube `mostradas` una unidad cada `RECUERDOS.intervaloMs`. Al volver atrás la secuencia se repite desde cero. Con `prefers-reduced-motion` se salta la fase 1 y `mostradas` arranca ya en el total (montón formado, sin animaciones ni temblor).
  - **Fase 1** (`.re-intro`): fondo oscuro de la paleta con `.grain`/`.halftone`, palabras en `.pop` escalonadas (`--d`), palabra clave (`RECUERDOS.introPalabraClave`) en `.outline` gigante (sin `.scribble`, para distinguirla de la carrera), estrella-pegatina distinta (`.re-burst`, gira con `steps(6)`) y marquee tenue «Recuerdos ·». Sale con `re-out` (transform + opacity).
  - **Fase 2** (`.re-main`): pegatina `etiqueta`, marquee girado con `RECUERDOS.marquee` (por defecto los lugares de los viajes) y el montón `.re-pile` (altura fija con `dvh`/`vh`). Cada `.re-photo` (marco blanco, sombra dura, `.tape` en una de cada tres) pasa a `.re-throw` cuando `k < mostradas()`: vuela a saltos con `steps()` desde un borde (arriba / izquierda / derecha), golpea con rebote (`--spring`) y se aplasta (squash) al aterrizar. Los valores de cada foto salen de `fotoStyle(k)` en `app.ts` (determinista, sin `Math.random`) como `--from-x`, `--from-y`, `--from-rot`, `--rot`, `--tx`, `--ty`, `--z`. Tras la última foto aparece `.stamp` con `RECUERDOS.sello` y el montón hace un pequeño temblor (`.re-shake`). Si una foto no tiene `src` se ve un placeholder con degradado y emoji.
- **Kilómetros / TikTok**: `animateCount()` sube de 0 al valor en 1,6 s con ease-out y `requestAnimationFrame`. Con `prefers-reduced-motion` muestra el valor final directamente.
- **Kilómetros**: el número va en dos capas con el mismo `count()`: contorno (`.outline`) y relleno que sube con `--p = count() / D.km` (solo `transform`). Pegatina «km», pista oval SVG (`.scribble`) que se dibuja en 1,6 s con un punto que la recorre (`offset-path`) y 8 huellas de zapatilla que aparecen a saltos.
- **Carrera destacada** (`CI = 5`): señal `fase` (1 = suspense, 2 = postal) en `app.ts`. `go(CI)` la pone a 1 y arranca un `setTimeout` de `CARRERA.introDuracionMs`; al salir de la pantalla o al destruir el componente se limpia el temporizador (`clearFase`), así que al volver atrás la secuencia se repite. Con `prefers-reduced-motion` se salta la fase 1 y se muestra la fase 2 sin animaciones. La navegación por toque no cambia.
  - **Fase 1** (`.ca-intro`): fondo oscuro de la paleta con `.grain`/`.halftone`, texto enorme con palabras en `.pop` escalonadas (`--d`), palabra clave (`CARRERA.introPalabraClave`) resaltada con `.scribble` y estrella-pegatina que gira a saltos, marquee tenue «Esta carrera ·». Sale con `ca-out` (transform + opacity) justo antes de cambiar de fase.
  - **Fase 2** (`.ca-main`): pegatina `etiqueta`, título en `.outline`, postal (`.ca-postal`: papel crema, borde blanco, sombra dura, cinta, foto 3:2 con `object-fit: cover` o placeholder con emoji, pie manuscrito, sello postal dentado y matasellos SVG «LUGAR · año»), `.stamp` con la distancia que se estampa con retraso, pegatinas de tiempo y fecha, dorsal opcional y marquee con el nombre de la carrera. `tiempo`, `dorsal` y `foto` son opcionales.
- **TikTok**: la cuadrícula `.streak` está en `position: absolute; inset: 0; z-index: -1`, con 15 columnas, `opacity: 0.45` y `pointer-events: none`. Las casillas se rellenan con `d < count()`; se colorean con `:nth-child` (cian, rosa, naranja) y solo parpadea la última (`.last`, `d === count() - 1`). El número tiene glitch con dos copias `::before`/`::after` (`data-t`) que saltan con `steps()`, scanlines estáticas, llama-sticker y marquee «Día N». El mensaje queda centrado en vertical. Si `TIKTOK.valor` supera 365, la cuadrícula se queda llena y ninguna casilla parpadea.
- **Test**: título gigante en contorno con pegatina `TEST.etiqueta` («Último reto»), progreso de 5 segmentos tipo cinta (`.qz-seg`), pregunta con garabato que se redibuja en cada pregunta, opciones-pegatina con letra A/B/C/D por contador CSS (no está en el DOM) y sello `.stamp` «Casi…» al fallar. No hay introducción con botón «Empezar» ni sello al acertar, porque exigirían cambiar la lógica de `quiz.ts`.
- **Regalo**: ticket de dos partes (vale + talonario), con muescas laterales y línea de corte, que baja a saltos con un pequeño rebote final. Lleva destello holográfico (cónico, solo `transform`), código de barras SVG decorativo con número de serie, sello «Canjeable» (`.stamp`) con retraso y dos marquees «Feliz aniversario ·» girados en sentido contrario (texto en `REGALO.titulo`). Al entrar en `GI`, `go(i)` lanza `burst(REGALO.confeti.cantidad)` tras 300 ms. «Volver a verlo» llama a `go(0)` y no reinicia `unlocked`.

## Comportamiento clave

- **Navegación**: toque en el tercio izquierdo = anterior; resto = siguiente; flechas y espacio con teclado. `tap()` ignora los clics dentro de `.quiz` y sobre cualquier `button`. El espacio no avanza durante el test.
- **Candado del test**: `go(i)` no permite pasar de `QI` a `GI` mientras `unlocked()` sea `false`. Solo `onUnlocked()` lo abre.
- **Test** (reglas): 5 preguntas, 4 opciones barajadas (Fisher-Yates) en cada intento. Al fallar, si `reiniciar` es `true` vuelve a la pregunta 1; si es `false`, repite la pregunta. Al acertar la última se emite `unlocked`.
- **Preguntas derivadas**: las 4 primeras se generan desde las constantes de canciones, viajes, TikTok y km, para que no se desincronicen. La 5.ª es de ejemplo y lleva un `TODO`.
- **Fondos**: una capa `.bg` por pantalla (degradado + 3 manchas desenfocadas + destello cónico), con fundido. Los colores vienen de `PALETTES` por custom properties (`vars(n)`). Las capas inactivas usan `visibility: hidden` y animaciones en pausa; `will-change` solo en la capa activa; `blur(40px)`. Cada pantalla suma una capa `.mix` (grano, trama de puntos y pegatinas del kit) dentro de su `.bg`.
- **Partículas**: `Fx` solo dibuja el confeti de `burst(n)`. El bucle corre con `runOutsideAngular`, arranca en `burst` y se detiene cuando no quedan partículas. Los emojis se prerenderizan en sprites cacheados (se vacían en `resize`) y se dibujan con `drawImage` y `setTransform`, para evitar lag en móvil.
- **Accesibilidad / móvil**: `prefers-reduced-motion` (apaga fondos, grano, marquee, `.pop`, destellos, glitch, parpadeos, sellos y barra de progreso; muestra completos mapa, ruta, ticket y contadores). Safe areas con `env(safe-area-inset-*)`, `100dvh` con respaldo `100vh`, `touch-action: manipulation`, `overscroll-behavior: none`, botones de mínimo 48 px y `-webkit-text-size-adjust: 100%`.

## Kit de estilo MIXTAPE (`src/styles.css`)

Utilidades reutilizables al inicio de `styles.css` (la estética de la portada, usada en todas las pantallas). Reglas del kit: solo se animan `transform`/`opacity` (y el trazo SVG), sin `blur` nuevos ni `will-change`, y todo se apaga con `prefers-reduced-motion`.

**Variables globales (`:root`)**

| Variable | Uso |
|---|---|
| `--spring` | Easing con rebote (overshoot) |
| `--step` | `steps(1)` para el movimiento a saltos (stop-motion) |
| `--accent-1/2/3` | Acentos de reserva (rosa, violeta, ámbar); `--m1/--m2/--m3` de la paleta de la pantalla tienen prioridad |
| `--ink` / `--paper` | Tinta casi negra y papel crema |
| `--stroke` | Grosor del contorno de `.outline` |
| `--hard-shadow` | Sombra dura sin desenfoque |

**Variables por elemento (opcionales)**: `--rot` (rotación), `--d` (retardo de entrada), `--speed` (vuelta de `.marquee`, def. 16 s), `--sw` (grosor de `.scribble`), `--pop-y`/`--pop-from`/`--pop-rot`/`--pop-dur` (ajustes de `.pop`), `--steps-dur` (ciclo de `.stop-motion`), `--ht-color`/`--ht-dot`/`--ht-size`/`--ht-opacity`/`--ht-at` (`.halftone`), `--tape-w` (ancho de `.tape`), `--outline-color` (`.outline`).

**Variables de la portada**: `--px`/`--py` (parallax de -1 a 1, se escriben sobre `.app`) y `--depth` (profundidad de cada mancha).

**Variables de pantalla**: `--p` (progreso 0-1 del contador de km, en `.km-stage`), `--r`/`--tr` (rotación de fila y miniatura en la lista de canciones), `--n`/`--t` (segmento actual y total en `.qz-seg`).

**Clases**

| Clase | Qué hace |
|---|---|
| `.grain` | Grano de película (SVG `feTurbulence`) con parpadeo a saltos |
| `.halftone` (`--bl`) | Trama de puntos con máscara radial; `--bl` la pasa a la esquina inferior izquierda |
| `.sticker` (`--flat`) | Pegatina con borde blanco y sombra dura; `--flat` quita borde y sombra (formas con `clip-path`) |
| `.tape` | Cinta adhesiva dentada |
| `.marquee` + `.marquee-track` | Cinta de texto en bucle. El texto va repetido en 8 `<span>`, porque el bucle desplaza el 50 % |
| `.outline` | Texto en contorno (`-webkit-text-stroke`) |
| `.stamp` | Sello rotado |
| `.scribble` | Trazo SVG que se dibuja solo (`<path pathLength="1">`) |
| `.pop` | Entrada con rebote (`translate`/`scale`/`rotate`) |
| `.stop-motion` | Saltos de posición y rotación con `steps()` |
| `.mix` | Capa de decoración dentro de `.bg` (no es del kit, pero la usan todas las pantallas) |
| `.vinyl` | Vinilo que gira (portada y canciones) |

Las clases de cada pantalla llevan prefijo: `spo-` (canciones), `vj-`/`map-`/`polaroid` (viajes), `km-`, `tk-`/`streak`, `qz-`/`quiz-`, `rg-`/`ticket`, `ca-` (carrera), `re-` (recuerdos).

## Datos y constantes (`src/app/constants/`)

Cada fichero contiene los textos, datos y paleta de su pantalla. Es lo único que hay que editar para personalizar la app.

| Fichero | Qué se edita |
|---|---|
| `portada.constants.ts` | `kicker`, `nombres`, `anio`, `textoInicio`, `textoCargando`, `iconoInicio`, `minMs`, `timeoutMs`, paleta |
| `canciones.constants.ts` | `lista` (la primera es la súper estrella), etiquetas, `emojiPorDefecto`, `emojis` (solo se usa `emojis[0]`), `audio`, `volumen`, paleta |
| `viajes.constants.ts` | `lugares` (orden de la ruta y del test), `PARADAS` (lon/lat, emoji, pie, `foto?`), `ORIGEN`, `COSTA`, paleta |
| `recuerdos.constants.ts` | `introTexto`, `introPalabraClave`, `introDuracionMs`, `etiqueta`, `fotos` (`{ src?, alt, pie?, emoji? }`), `intervaloMs`, `aspecto` (def. `'3 / 4'`), `marquee`, `sello`, paleta (todo de ejemplo) |
| `km.constants.ts` | `valor`, `unidad`, paleta |
| `carrera.constants.ts` | `introTexto`, `introPalabraClave`, `introDuracionMs`, `titulo`, `etiqueta`, `lugar`, `fecha`, `distancia`, `unidad`, `tiempo?`, `dorsal?`, `foto?`, `fotoAlt`, `emojiPlaceholder`, `pie`, `matasellos`, paleta (todo de ejemplo) |
| `tiktok.constants.ts` | `valor`, `unidad`, `diasCuadricula`, paleta |
| `test.constants.ts` | `reiniciar`, `etiqueta`, `textos`, `preguntas` (`q`, `ok`, `mal[3]`), paleta |
| `regalo.constants.ts` | `premio`, `titulo`, `etiquetaVale`, `botonVolver`, `confeti` (`cantidad`, `emojis`), paleta |

- `data.ts` es solo un agregador: exporta `D`, `QUIZ` y `PALETTES`. `PALETTES` es `PorPantalla<Paleta>` (9 entradas de `[fondoA, fondoB, mancha1, mancha2, mancha3]`).
- Índices en `app.ts`: `RI = 3` (recuerdos), `KI = 4` (km), `CI = 5` (carrera), `TI = 6` (TikTok), `QI = 7` (test), `GI = 8` (regalo). Al añadir pantallas hay que revisar `screens`, `PALETTES`, los `@case`/`@if (n === …)` de `app.html`, `vars(n)` y los disparadores de `animateCount` y del confeti.
- La foto de la carrera va en `public/` (ahora `/img/viaje-corunia.jpg`; en la URL no va «public») y no se sube a repositorios públicos.
- Las fotos de la galería de recuerdos van en `public/fotos/recuerdos/` (p. ej. `/fotos/recuerdos/01.jpg`) y tampoco se suben a repos públicos. Conviene reducirlas a ~900 px de ancho y comprimirlas (≈150-250 KB cada una), porque se cargan todas al entrar (`loading="eager"`).
- **Reglas de precarga**: toda imagen nueva en constantes (`foto`/`src`) se precarga sola si pertenece a recuerdos, carrera o paradas de viajes; si se añade otro origen de imágenes hay que incluirlo en `urlsImagenes()` (`preload.ts`). El audio NO se precarga (iOS lo bloquea antes del toque): se crea y reproduce en `start()`. Un fallo de carga nunca bloquea. Prefijo de clases `ld-`; solo `transform`/`opacity`.
- Si se cambia el orden de las paradas en `viajes.constants.ts`, hay que revisar `lugares` y la pregunta 2 del test.
- Los datos actuales son de ejemplo. Hay que sustituirlos por los reales.


## Convenciones

- Componentes standalone, `signal`/`computed`/`output`/`viewChild`; nada de NgModules.
- Control flow nuevo (`@if`, `@for`, `@switch`), no `*ngIf` ni `*ngFor`.
- Estilos globales en `src/styles.css` (los componentes no usan `styles`). Diseño mobile first con `max-width: 480px`.
- Textos en español, comillas angulares «» y apóstrofo tipográfico ’.
- Evitar `{` `}` y `@` literales en las plantillas (Angular los interpreta).
- Las custom properties de paleta (`--a`, `--b`, `--m1`…) solo existen dentro de `.bg` o donde se aplique `[style]="vars(n)"`.
- Cambios pequeños y localizados. No romper el candado del test ni la navegación.
- No aplicar varios `ide_apply_diff` en paralelo sobre el mismo fichero (ya corrompió `app.ts` una vez).

## Decisiones tomadas

- **Spotify**: no se usa la Web API (límites en modo desarrollo: Premium obligatorio, 5 usuarios y `preview_url` en `null`). Las canciones se eligen a mano. La pantalla imita el aspecto de Spotify solo con CSS.
- **Audio**: un MP3 local en `public/audio/`, reproducido tras el toque inicial por la política de autoplay.
- **Candado del test**: es solo un juego. Las respuestas correctas están en el código fuente.
- **Datos a mano**: nada de backend; todo en `constants/`.
- **Sin flotantes**: no hay emojis flotantes por rendimiento; solo queda el confeti final.
- **Estilo MIXTAPE**: todas las pantallas comparten el kit de `styles.css` (collage, pegatinas, sombras duras, grano y trama de puntos) en lugar de un estilo distinto por pantalla.
- **Sin router**: la app es una sola vista controlada por signals.

## Pendiente / ideas (por prioridad)

1. Sustituir los datos de ejemplo por los reales y personalizar la 5.ª pregunta.
2. Añadir `public/audio/super-estrella.mp3` y revisar los derechos.
3. Revisar el aspecto visual en 360, 390 y 430 px (el CSS está ajustado pero no se ha comprobado en dispositivo) y la forma del contorno y los puntos del mapa.
4. Fotos de los viajes (`foto` en cada parada) y portadas de las canciones en `public/`.
5. Reproductor embebido de Spotify (`open.spotify.com/embed/track/<ID>`), opcional.
6. Estadísticas del chat de WhatsApp (mensajes, emoji más usado, hora más activa).
7. Carta final personal y botón para compartir una pantalla como imagen.
8. Despliegue privado (enlace no público o con contraseña) antes del día del aniversario.


## Límites del proyecto

- No añadir backend, analítica ni trackers.
- No subir fotos, audio ni datos personales a repositorios públicos.
