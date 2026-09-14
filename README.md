# CMS MangaMukai

Aplicación de escritorio (Windows) para publicar contenido en la web de MangaMukai.

## Stack

- Electron 44 (`electron/main.ts`, `electron/preload.ts`; empaquetado con electron-builder)
- React 19 + TypeScript
- Vite 8 + vite-plugin-electron
- Tailwind CSS v4 (`@tailwindcss/vite`)
- react-router-dom (HashRouter, para cargar desde disco)
- @iconify/react con la colección `fa6-solid` empaquetada (mapa central en `src/icons.ts`)
- Fuentes empaquetadas con @fontsource (`src/fonts.css`)

## Comandos

```bash
npm install          # instalar dependencias
npm run dev          # versión developer: abre la app de escritorio con recarga en caliente, sin instalar
npm run build        # compila renderer + main/preload (dist/ y dist-electron/)
npm run pack         # app sin instalar en release/<version>/win-unpacked/
npm run build:win    # instalador: release/<version>/CMS MangaMukai-Setup-<version>.exe
npm run lint         # oxlint
```

`scripts/build-win.mjs` reintenta el rename de `win-unpacked` y, si un vigilante de archivos (editor, antivirus) lo bloquea con EPERM, mueve la carpeta copiándola; después genera el NSIS.
Icono de la app: poner `build/icon.ico` (256×256) y electron-builder lo usará; hoy se usa el de Electron por defecto.

## Mukai-Music (audio del equipo)

La onda del sidebar se conecta sola al arrancar al audio que reproduce Windows (captura de escritorio con loopback:
`getUserMedia` con `chromeMediaSource: 'desktop'`, y como alternativa `getDisplayMedia` atendido por
`session.setDisplayMediaRequestHandler` con `audio: 'loopback'`). No hay diálogos ni clics: si la captura se corta,
se reintenta sola. `autoplay-policy=no-user-gesture-required` permite arrancar el AudioContext sin gesto.

Los controles de abajo mandan sobre la reproducción del equipo (Spotify, navegador…) a través de un trabajador
PowerShell persistente (`electron/mediaBridge.ts`, IPC `media-control` y `now-playing`): play/pausa, siguiente,
anterior y silencio se envían como teclas multimedia; aleatorio y "qué está sonando" (título · artista, estado) usan las
Global System Media Transport Controls. La cortina al pasar el ratón por la onda muestra lo que suena; el estado se
sondea cada 2 s, así que aparece al instante. Sin carátula por ahora.

## Ventana

Sin marco clásico (`titleBarStyle: 'hidden'` + `titleBarOverlay`): la barra superior del diseño (48px, neutral-800)
es la barra de título, se arrastra desde ella y los controles de Windows se dibujan encima, a la derecha.
Para comprobar la app sin abrirla a mano: `CMS_SCREENSHOT=captura.png npx electron .` renderiza en una ventana oculta,
guarda una captura y sale; `CMS_ROUTE=/mangas/34523` abre directamente esa ruta, `CMS_WINDOW=1920x1080` fija el tamaño
y `CMS_SCREENSHOT_DELAY` (ms) espera a la API. `CMS_EVAL=<expresión JS>` se evalúa en la página antes de capturar
(imprime el resultado como `[CMS_EVAL]`); la ventana se muestra invisible tras evaluarla para que la captura refleje los cambios.

## Estructura

```
src/
  assets/            imágenes y vectores usados por la app
  data/              tipos del dominio (Manga, etiquetas, formatos) y del clima (weather.ts)
  icons.ts           ids de Iconify usados en toda la app
  layout/            AppShell, IconRail, NavPanel, MusicPlayer, TopBar
  features/mangas/   FilterBar, SearchBar, SortControls, MangaCard, Pagination, useCatalog
  services/          mangaApi.ts — cliente de la API REST de WordPress (mangamukai/v1)
  features/inicio/   gráficos SVG, selector, clima de Lima y datos de diseño del dashboard
  pages/             InicioPage, MangasPage, MangaDetailPage y páginas provisionales
Assets/              material original (Figma, imágenes fuente)
Assets/figma/        especificación extraída del diseño
```

Alias `@/` → `src/`.

## Diseño

Figma: https://www.figma.com/design/CAX69Z6eL1GCTxi17kzYUH/CMS-MangaMukai
Tokens y medidas extraídos en `Assets/figma/mangas-spec.md`.

## Inicio

La app abre en `#/inicio`. `src/pages/InicioPage.tsx` conserva la composición del diseño de 1440×1025:
panel principal neutral-800, tarjetas de gráficos en #19191c con borde y radio de 16px, título Audiowide con el torii,
bienvenida, clima de Lima y las tres filas de tarjetas. Reutiliza `AppShell` para mantener los paneles,
la navegación, la barra superior y el reproductor. El JSX original se conserva íntegro en
`Assets/figma/inicio-original.txt`; `src/pages/inicio.css` adapta las medidas al ancho de la ventana y
define el acento morado (`--inicio-accent*`) que comparten gráficos, enlaces y el selector.

El banner usa copias de las imágenes entregadas en la raíz: `src/assets/home-banner-background.png` y
`src/assets/home-banner-character.png`. Conserva la transparencia original del personaje para dejarlo salir
por encima del marco blanco de 2px, con esquinas rectas. El rótulo «MANGA MUKAI» usa Russo One local,
inclinación, brillo blanco (sin contorno) y dos destellos CSS anclados a las letras; en ventanas estrechas el
rótulo se reduce (8.2cqw, tope 74px) (arriba a la derecha de MANGA y abajo a la
izquierda de MUKAI, como en la referencia). La fuente es una aproximación al estilo de la referencia, no una
identificación de su tipografía original. Fuente y licencia:
[Google Fonts / Russo One](https://github.com/google/fonts/tree/main/ofl/russoone), `public/licenses/RussoOne-OFL.txt`.
Los iconos de los filtros de Mangas están en `src/assets/filter-icons.ts`, registrados localmente en Iconify;
reproducen las siluetas, orientación y colores de la referencia sin cambiar la lógica de los filtros.

Los anillos, las líneas con selección de punto y las columnas usan SVG locales. «Resumen de registros web»
(variación frente al período anterior junto al título, en Michroma) muestra registros por tramos: dos intervalos
por día (0–12 h y 12–24 h) en la vista semanal y dos quincenas por mes de los últimos seis meses en la mensual, con
una segunda línea de media móvil de tres tramos calculada sobre la misma serie; solo lleva líneas horizontales
(ejes en Michroma), sin relleno bajo la curva y con puntos parpadeantes sobre ambas líneas. Registros y tráfico
comparten `IntervalChart` (DashboardCharts.tsx): cada etiqueta del eje X marca el inicio de su grupo (día o mes),
el primer tramo cae justo sobre ella y el resto avanza hacia la siguiente; el último grupo se comprime hasta el
final de la cuadrícula. Tráfico tiene su propio selector Semanal/Mensual (semana en curso o quincenas). Tooltip gris de dos líneas («+52 registros» / «Lunes 14 de setiembre» en el punto que cae sobre el día y
«…/24H» en el intermedio; en mensual «Julio del 2026» y «…/2.ª quincena»; «+155 visitantes» en tráfico), por hover
o flechas ← →; en Registros
queda siempre visible y en Tráfico solo mientras el puntero (o el foco) está sobre el gráfico. Las fechas salen de
la semana y los meses en curso (`weekDayLabel`, `monthLabel`). Publicaciones lleva su eje X en Michroma.
Publicaciones dibuja los últimos seis meses hasta el actual (etiquetas de mes según `es-PE`, p. ej. «Set») con
columnas en degradado, línea de evolución y valor por mes. Los tres gráficos se dibujan en píxeles reales del
contenedor (`useElementSize.ts`: medida al montar + ResizeObserver) para que textos y trazos no se estiren, y la
fila del medio absorbe el alto sobrante para que el panel llegue hasta abajo, repartido 2:1 entre la fila del medio (mín. 300px) y la inferior (mín. 256px).
El selector Semanal/Mensual (`PeriodSelect.tsx`, menú propio en lugar del nativo de Windows) actualiza los valores,
la comparación y las etiquetas. Las métricas de registros, biblioteca, publicaciones y tráfico siguen siendo
datos de diseño en `src/features/inicio/demoData.ts`, pendientes de conectar a estadísticas.

«Series más vistas» sí usa datos reales de mangamukai.com (`useWebActivity.ts`, `RecentActivity.tsx`): las cinco
portadas más vistas a todo el ancho, con el puesto dentro de cada una pegado a la esquina inferior izquierda
(recortado a propósito, sin contenedor),
combinando `GET /popular-women` y `/popular-men` (campo `totalViews`, acumulado histórico); el número escala con el
ancho de la tarjeta (`cqw`), cada portada enlaza a la ficha de la serie y junto al título se suma «+89K vistas».
Al pie va el flujo de monetización (`MonetizationFlow.tsx`, datos de diseño en `DEMO_MONETIZATION`): bloque
«Monetización» pegado al borde izquierdo de la tarjeta (margen negativo igual al relleno), nodo del rayo adosado
con la misma altura y tres cintas curvas hacia Suscripciones (usuarios suscritos), Monedas (recargas) y Tienda
(productos vendidos), sin importes; en tarjetas estrechas oculta las pastillas y el bloque del título. Se renueva al volver a la ventana si pasaron más de 5 min.
`fetchLatestChapters` (`/latest-*`) queda disponible en `mangaApi.ts` aunque la tarjeta ya no lo muestra. La API no expone datos de cuentas ni vistas
por capítulo (solo por serie), así que esos datos no aparecen hasta que WordPress publique un endpoint.

Al entrar a Inicio todo se anima (`inicio.css`, bloque «Animaciones de entrada»): las tarjetas suben en cascada,
los anillos de Biblioteca giran y se trazan uno tras otro, las líneas de Registros/Tráfico y las cintas de
Monetización se dibujan (`pathLength="1"` + `stroke-dashoffset`), las columnas crecen y las portadas aparecen
escalonadas (`--i`). Se repite en cada visita porque la ruta vuelve a montar los componentes, y se desactiva con
`prefers-reduced-motion`. Para revisarla en captura: `CMS_EVAL` con `document.getAnimations()` pausadas en un
`currentTime` concreto.

El clima de Lima es real: `electron/weather.ts` consulta MET Norway (Locationforecast 2.0, CC BY 4.0)
desde el proceso principal con `User-Agent` propio, `If-Modified-Since` y caché según `Expires`, y lo expone
al renderer como `window.cms.limaWeather()`. `useLimaWeather.ts` refresca cada 15 min, al volver la ventana
al frente o al recuperar la conexión; `WeatherPanel.tsx` muestra la temperatura prevista para la hora más
cercana, el estado (icono según cielo/lluvia/niebla, día/noche) y la máxima prevista de los cinco días
siguientes (la mínima queda en el tooltip). El crédito a MET Norway que exige la licencia va en el tooltip
de la descripción, no como texto visible. Si la API falla se conserva la última previsión válida o se
ofrece reintentar.

## API

Base: `https://mangamukai.com/wp-json/mangamukai/v1` (configurable en `.env` con `VITE_API_BASE_URL`, ver `.env.example`).
Endpoints de lectura públicos y con CORS abierto. Por ahora la página Mangas consume `GET /catalog`
(limitado a 50 series en el cliente mientras se prueban las conexiones). `GET /catalog?refresh=1` salta la caché de 15 min. Inicio usa además `/popular-*` (vistas por serie) y `/latest-*` (últimos capítulos).
La ficha de una serie (`#/mangas/:id`, al pulsar una portada) usa `GET /manga/{id}` y `GET /series/{id}/chapters`
(total, de pago y gratis se calculan en el cliente). La descripción se limpia del título que la web antepone.
No hay endpoints de escritura todavía: "Editar serie" abrirá su propia página; likes/guardados se muestran como "—".
El buscador del listado entiende fechas además de texto: `enero`, `enero 2025`, `18/02/2025`, `02/2025`, `2025`
(`src/features/mangas/search.ts`).

Campos que el catálogo todavía no expone y se rellenan por defecto: vistas (`views: null`, se oculta el chip),
color/B&N (`'color'`) y HOT (`false`). El número de capítulos es el último `numero` de `capitulosRecientes`.
