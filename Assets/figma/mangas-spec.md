# Pantalla "Mangas" — especificación extraída de Figma

Fuente: https://www.figma.com/design/CAX69Z6eL1GCTxi17kzYUH/CMS-MangaMukai?node-id=0-1
Frame: 1440 × 1854, fondo negro.

## Tipografías (Google Fonts)
- Montserrat — UI general (nav, botones, chips, textos)
- Audiowide — títulos display ("MANGAS" 48px, "147 Ch" 16px)
- Michroma — etiquetas ("Explora" 14px, "Recientes" 12px, estado de tarjeta 10px)
- Poppins — título de tarjeta (12px medium)
- Bai Jamjuree — contador "812" (20px)

## Colores
- Fondo página: black; glow radial fuchsia-900 en esquina sup. izq.
- Barra superior / panel principal: neutral-800
- Pie de tarjeta: neutral-700, borde neutral-500/40
- Barra de filtros: zinc-800; chip activo neutral-600, radio 3px, sombra
- Buscador: neutral-700, borde neutral-500, radio 2xl
- Tipos: Manga fuchsia-600 · Manhwa purple-600 · Manhua green-500
- Chips extra: Color blue-600 · B&N white/texto negro · HOT orange-600 · vistas black
- Estado: Ongoing green-600 · Paused red-600 · Progress amber-500
- Paginación: activa fuchsia-700 (borde stone-300); resto zinc-900 borde fuchsia-600/25
- Botón "Publicar Manga": zinc-300, texto negro, radio xl, 224×64

## Layout
- Rail de iconos: x 0–96, avatares 48px (activo con borde 4px fuchsia-500)
- Panel nav: x 93–349 (256px), gradiente white/10→white/5, borde white/10
  - "Explora" (Michroma 14) + separador
  - Items (Montserrat 16 medium): Inicio, Mangas (activo: pill zinc-500/40), Capítulos, Anuncios, Monedas, Suscripción, Tienda, Almanaque, Mukai-Music
  - Bloque logo (272×91) en y≈869 y barra de herramientas neutral-950 h-16 en y≈962
- Main: x 359–1430
  - TopBar h-48 neutral-800: avatar 32px, "Hola! Jose Manuel", campana con punto rojo, icono salir
  - Hero image 1081×609 desde y=46 (detrás del contenido)
  - Título "MANGAS" en (398, 90); contador "812" en (656, 107)
  - "Filtros Avanzados" botón outline 208×44 en (398, 188)
  - Barra de filtros 777×44 en (629, 189): Todos* · Manga · Manhwa · Manhua | Color* · B&N · HOT
  - Panel 1023×1583 en (388, 254), radio 2xl
    - "Series Publicadas" (411, 277) · buscador 288×36 (891, 269) · orden A/Z · "Recientes"
    - Separador y=320
    - Grilla 5 col × 4 filas; tarjeta 180px; columnas cada ~201px; filas cada ~350px
    - Tarjeta: imagen 180×277 radio-t-xl; chips (44×14, 9px) a 11px del borde inferior de la imagen;
      pie 44px: título centrado + "147 Ch" (Audiowide) + punto de estado + estado (Michroma 10)
    - Paginación centrada en y≈1763: flechas + botones 32×32, número 24px semibold

## Correcciones tras ver la captura del diseño (2026-09-12)
- El riel izquierdo es la forma negra `componente_oscuro_vector_recto_derecha.svg` (lado derecho recto, esquinas izquierdas curvas), estirada de y=17 hasta el reproductor.
- El bloque inferior del sidebar es el reproductor Mukai-Music: onda de audio magenta (272×91) + barra con shuffle / anterior / play / siguiente / volumen.
- Iconos de estilo sólido (Font Awesome). En código: Iconify `fa6-solid:*`, mapa en `src/icons.ts`.
- Barra superior: campana con punto rojo + engranaje (ajustes).
- "Filtros Avanzados" lleva chevron hacia la derecha. "MANGAS" tiene sombra/subrayado azul claro.
- Tarjetas con borde completo neutral-500/40 y esquinas redondeadas.

## Ajustes pedidos por el usuario (2026-09-12, 2ª ronda)
- Grilla fluida de 5 columnas con gap 12px (tarjetas ~187px, portada con aspect 180/277); títulos de tarjeta alineados a la izquierda.
- Riel: SVG de 68px pegado al panel de navegación (right-0), top 8px, con su degradado (brightness 0.7, sin negro).
- Panel nav ocupa el ancho restante del sidebar (sin hueco con el main).
- Reproductor: onda 72px + controles 56px (sidebar máx. 995px).
- Título "MANGAS" sin sombra azul. Hero desplazado 48px hacia arriba (detrás de la barra superior).
- Barra de chips (Todos/Manga/… Color/B&N/HOT) oculta por defecto; "Filtros Avanzados" la despliega hacia la derecha (clip-path). Barra h-12, chips h-9.

## 3ª ronda (2026-09-12)
- Título "MANGAS" y contador centrados verticalmente con el botón "Publicar Manga".
- Riel: vector como máscara, relleno radial `at 57% 87%` negro 24 % (1 % → 79 %, transparente al 100 %), alto 652.
- Buscador: placeholder "Busca por título o tipo de serie"; botón calendario a la izquierda de A/Z que lo convierte en selector de mes (filtra por published_at).
- Conectado a la API real: GET /catalog, 50 primeras series, contador = total (528).
- Riel: el vector conserva su proporción (289×2086 → 90×652), sin estirar; relleno radial negro 24 %.
- Calendario y A/Z juntos (gap 6px); "Recientes" separado (24px).
- Banda de la onda de sonido: gradiente lineal a la derecha blanco 12 % → blanco 8 %.

# Pantalla "Ficha de serie" (2ª parte del diseño)

Frame 1440×1025. Mismo sidebar y barra superior. Panel neutral-800 radio 2xl en (370, 56) de 1060×958.
- Flecha volver (trazo 5px) en (392, 78–102). "ID 23536445" Bai Jamjuree 20 en (411, 143).
- Botones 192×56 radio xl en y=115: "AIOSEO" outline blanco (x 807, icono 844, texto 885, 18px);
  "Nuevo capítulo" blanco/texto negro (x 1007, icono 1017, texto 1047); "Editar serie" pink-600 (x 1207, icono 1234, texto 1269).
- Títulos de sección Audiowide 20: Título (408, 209), Portada (1110, 209), Descripción (411, 314), Tags (411, 615),
  Publicación (412, 773), Datos (1110, 741).
- Campo título 667×48 neutral-700 radio md en (408, 241), texto 20px. Descripción 667×240 en (408, 355), texto 16 medium justificado.
- Tags: chips 128×44 radio 10 neutral-700, 5 por fila (x 408, 543, 677, 810, 945), filas y=658 y 705, texto 16 medium centrado.
- Publicación: filas (icono 28 + etiqueta 20px en x 443 + valor 483×36 neutral-700 en x 592, texto 20 semibold) en y 817/857/897/937:
  Tipo (punto de color del tipo) · Estudio · Plataforma · Publicación (dd/mm/yyyy).
- Portada 302×427 en (1110, 241). Barra "Cambiar portada" 288×56 zinc-800 radio lg en (1113, 612) con estado (pill neutral-700, punto verde, Michroma 14) a la derecha.
- Toggles 144×44 sin radio en y=678: "Estreno" purple-600 con estrella amarilla (x 1110) y "Color" blue-600 con paleta (x 1264).
- Datos de la serie: filas de 32px (etiqueta 20px en x 1110, valor alineado a la derecha en 1419): Total de capítulos, Capítulos de pago,
  Capítulos gratis, Visualizaciones, Likes, Guardados.
- Datos reales: /manga/{id} (titulo, titulo_original, portada, fecha_manga, studio, platform, tipo, genres, descripcion, status) y
  /series/{id}/chapters (is_paid). Likes/Guardados/Visualizaciones no existen en la API.

## Ajustes (2026-09-12, ficha y listado)
- Ficha: estado dentro de la portada (abajo-derecha), sin "Cambiar portada"; iconos globo / cuadrado-más / lápiz-cuadro / máscaras / edificio / cubos / periódico.
- Ficha en layout flexible: columna izquierda crece, columna de portada (302px) pegada al borde derecho al maximizar. Sin modo edición ("Editar serie" tendrá página propia).
- Tags: carrusel infinito cuando el texto no cabe (MarqueeText). Descripción sin el título repetido.
- Listado: un solo buscador (título, tipo o fecha); sin botón de calendario.
- Reproductor: solo la onda (a todo el ancho, 64 barras) y controles juntos (gap 8px). Controles de ventana pegados al bloque de usuario (pr 140px).
- Listado: grilla `auto-fill, minmax(180px, 1fr)` → 5 columnas a 1440, 6 a ~1600, 7 a 1920 (las portadas se mantienen cerca de los 180px del diseño en vez de estirarse).
- Etiquetas de portada más grandes (20px de alto, texto 11px) y la de vistas siempre visible (0 hasta que la API la exponga).
- Puntos de estado con parpadeo y halo (StatusDot) en listado y ficha.
- Sidebar y contenedores principales ocupan todo el alto de la ventana en pantallas altas (sin tope de 995px; paneles flex-1).
- Listado: tamaño de página = columnas × 4 filas (useGridColumns mide el contenedor), así ninguna fila queda incompleta con 6 o 7 columnas.
- Ficha: contadores en un bloque de 302px (alineados con el borde derecho de la portada) + fila "Comentarios" (suma de comentarios de los capítulos vía wp/v2/comments?post=ids); margen inferior del panel = superior (8px).
- Barra superior fija (sticky) para que los controles nativos de la ventana siempre queden sobre ella al hacer scroll.
- Reproductor: cortina al pasar el ratón sobre la onda con "qué está sonando" (pista local, o sesión multimedia de Windows vía PowerShell/GSMTC: título · artista · app).

- Ficha: se eliminan las filas "Capítulos de pago" y "Capítulos gratis" (queda Total de capítulos, Visualizaciones, Likes, Guardados, Comentarios).
- Reproductor: la onda se conecta sola al audio del equipo y no reacciona a clics; los botones controlan la reproducción de Windows (teclas multimedia + GSMTC para aleatorio); la cortina muestra solo título y artista, al instante (sondeo continuo).
