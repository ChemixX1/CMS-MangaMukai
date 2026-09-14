/**
 * Mapa central de iconos (Iconify). Cambiar un icono = cambiar aquí su id.
 * Ids en formato "coleccion:nombre" (https://icon-sets.iconify.design).
 */
export const ICONS = {
  nav: {
    inicio: 'fa6-solid:house',
    mangas: 'fa6-solid:book',
    capitulos: 'fa6-solid:book-open',
    anuncios: 'fa6-solid:bullhorn',
    monedas: 'fa6-solid:coins',
    suscripcion: 'fa6-solid:award',
    tienda: 'fa6-solid:store',
    almanaque: 'fa6-solid:calendar-days',
    mukaiMusic: 'fa6-solid:music',
  },
  topbar: {
    bell: 'fa6-solid:bell',
    settings: 'fa6-solid:gear',
  },
  player: {
    shuffle: 'fa6-solid:shuffle',
    prev: 'fa6-solid:backward-step',
    play: 'fa6-solid:play',
    pause: 'fa6-solid:pause',
    next: 'fa6-solid:forward-step',
    volume: 'fa6-solid:volume-high',
    muted: 'fa6-solid:volume-xmark',
  },
  filters: {
    todos: 'fa6-solid:table-cells-large',
    manga: 'fa6-solid:book',
    manhwa: 'fa6-solid:mobile-screen-button',
    manhua: 'fa6-solid:book-open',
    color: 'fa6-solid:palette',
    bn: 'fa6-solid:circle-half-stroke',
    hot: 'fa6-solid:fire-flame-curved',
  },
  actions: {
    plus: 'fa6-solid:plus',
    filtros: 'fa6-solid:sliders',
    chevronRight: 'fa6-solid:chevron-right',
    chevronLeft: 'fa6-solid:chevron-left',
    search: 'fa6-solid:magnifying-glass',
    sortAlpha: 'fa6-solid:arrow-down-a-z',
    sortAlphaReverse: 'fa6-solid:arrow-down-z-a',
    recientes: 'fa6-solid:clock-rotate-left',
  },
  detail: {
    back: 'fa6-solid:arrow-left',
    seo: 'fa6-solid:globe',
    newChapter: 'fa6-solid:square-plus',
    edit: 'fa6-solid:pen-to-square',
    premiere: 'fa6-solid:star',
    color: 'fa6-solid:palette',
    type: 'fa6-solid:masks-theater',
    studio: 'fa6-solid:building',
    platform: 'fa6-solid:cubes',
    published: 'fa6-solid:newspaper',
  },
  card: {
    views: 'fa6-solid:eye',
    color: 'fa6-solid:palette',
    bn: 'fa6-solid:circle-half-stroke',
    hot: 'fa6-solid:fire-flame-curved',
  },
} as const
