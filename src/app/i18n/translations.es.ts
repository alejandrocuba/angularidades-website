import { TranslationDictionary } from './i18n.model';

export const TRANSLATIONS_ES: TranslationDictionary = {
  meta: {
    siteName: 'Angularidades',
    tagline: 'Conversaciones alrededor de Angular en español',
    homeTitle: 'Angularidades | Episodios, invitados y mapa de la comunidad Angular',
    homeDescription:
      'Podcast con invitados hispanohablantes compartiendo aprendizajes para desarrolladores Angular. Busca episodios por tema, invitado o país.',
    cliTitle: 'angularidades-cli | Automatización del podcast Angularidades',
    cliDescription:
      'Herramienta CLI para planificar, estructurar, validar y publicar episodios de Angularidades en YouTube.',
    sponsorshipTitle: 'Patrocinio | Angularidades Podcast',
    sponsorshipDescription:
      'Conecta tu marca con ingenieros, arquitectos y líderes técnicos de Angular en español.',
    aboutTitle: 'Acerca de | Angularidades Podcast',
    aboutDescription:
      'Historia de Angularidades, su creador Alejandro Cuba Ruiz y el stack técnico detrás del podcast.'
  },
  nav: {
    skipToContent: 'Saltar al contenido principal',
    episodes: 'Episodios',
    cli: 'CLI',
    sponsorship: 'Patrocinio',
    about: 'Acerca',
    menu: 'Menú',
    closeMenu: 'Cerrar menú',
    switchLanguage: 'EN',
    primaryLabel: 'Navegación principal'
  },
  archive: {
    heroTitle: 'Un podcast sobre Angular en español.',
    heroSubtitle:
      'Conversaciones con Google Developer Experts, ingenieros frontend, arquitectos de software y voces de la comunidad hispanohablante.',
    searchLabel: 'Buscar episodios, invitados o países',
    searchPlaceholder: 'Buscar por tema, invitado o país...',
    clearSearch: 'Limpiar búsqueda',
    shuffle: 'Aleatorio',
    shuffleTitle: 'Episodio al azar',
    watchEpisode: 'Ver episodio',
    anotherRandom: 'Otro al azar',
    closePopover: 'Cerrar',
    openEpisode: 'Abrir episodio',
    loadMore: 'Ver más',
    scrollForMore: 'Desliza para ver más episodios',
    noResults: 'No se encontraron episodios con ese criterio.',
    resetFilters: 'Restablecer filtros',
    locationFilterPrefix: 'Ubicación:',
    clearLocationFilter: 'Quitar filtro de ubicación',
    allTopics: 'Todos',
    topicsLabel: 'Filtrar por tema',
    guestsLabel: 'Invitados:'
  },
  globe: {
    title: 'Comunidad en el mundo',
    subtitle: 'Toca un punto naranja para ver invitados y filtrar episodios',
    dragHint: 'Arrastra para girar',
    emptyLocations: 'Aún no hay ubicaciones asignadas en episodes.yaml.',
    filterByLocation: 'Filtrar episodios',
    closeCard: 'Cerrar ficha',
    episodesCount: 'episodios',
    guestsTitle: 'Invitados desde esta ubicación'
  },
  detail: {
    backToArchive: 'Volver al archivo',
    episodePrefix: 'Episodio',
    recordedOn: 'Grabado el',
    publishedOn: 'Publicado el',
    guestsTitle: 'Invitados',
    locationsTitle: 'Ubicación',
    watchOnYoutube: 'Ver en YouTube',
    listenOnSpotify: 'Escuchar en Spotify',
    listenOnApple: 'Apple Podcasts',
    playVideoLabel: 'Reproducir video del episodio en YouTube',
    descriptionTitle: 'Notas del episodio',
    previousEpisode: 'Episodio anterior',
    nextEpisode: 'Episodio siguiente',
    notFoundTitle: 'Episodio no encontrado',
    notFoundBody: 'El número de episodio solicitado no existe en el archivo actual.'
  },
  cli: {
    eyebrow: 'Herramienta de publicación de episodios',
    title: 'angularidades-cli',
    subtitle:
      'La herramienta de línea de comandos que impulsa la planificación, postproducción y publicación de cada episodio de Angularidades.',
    installTitle: 'Instalación rápida',
    commandsTitle: 'Comandos principales',
    workflowTitle: 'Flujo de producción',
    viewOnGithub: 'Ver repositorio en GitHub',
    commands: [
      {
        cmd: 'angularidades scaffold <episode>',
        desc: 'Crea la estructura de carpetas del episodio y descarga subtítulos iniciales desde YouTube.'
      },
      {
        cmd: 'angularidades doctor <episode>',
        desc: 'Ejecuta diagnósticos de conectividad, credenciales OAuth2 y alineación de metadatos.'
      },
      {
        cmd: 'angularidades publish <episode> --dry-run',
        desc: 'Previsualiza el payload exacto antes de sincronizar títulos, notas y transcripciones.'
      },
      {
        cmd: 'angularidades completion',
        desc: 'Genera autocompletado dinámico en Zsh para comandos, alias y números de episodio.'
      }
    ],
    steps: [
      {
        title: '1. Planificación asistida',
        desc: 'El agente Planner genera el guion técnico en 0_planner/script.md a partir del perfil del invitado.'
      },
      {
        title: '2. Postproducción y subtítulos',
        desc: 'Los subtítulos se dividen, corrigen con vocabulario técnico de Angular y se validan al 100%.'
      },
      {
        title: '3. Publicación sincronizada',
        desc: 'Un solo comando sube metadatos y transcripción final en español mediante la YouTube Data API v3.'
      }
    ]
  },
  sponsorship: {
    eyebrow: 'Colaboraciones',
    title: 'Patrocina Angularidades',
    subtitle:
      'Llega directamente a desarrolladores senior, arquitectos frontend y líderes técnicos hispanohablantes que construyen productos con Angular cada día.',
    metrics: {
      episodesLabel: 'Episodios publicados',
      viewsRange: '150-1.2K',
      viewsLabel: 'Vistas promedio en YouTube',
      durationRange: '45-60m',
      durationLabel: 'Duración técnica promedio'
    },
    formatsTitle: 'Formatos de patrocinio',
    formats: [
      {
        name: 'Mención Pre-Roll',
        tag: '30 segundos al inicio',
        desc: 'Presentación directa del sponsor antes de arrancar la conversación técnica del episodio.',
        points: [
          'Lectura natural por el host en YouTube y audio',
          'Enlace destacado en las notas del episodio y descripción',
          'Ideal para lanzamientos, eventos y herramientas dev'
        ]
      },
      {
        name: 'Bloque Mid-Roll',
        tag: '60 a 90 segundos',
        desc: 'Espacio editorial en el punto de mayor retención para explicar el caso de uso real de tu producto.',
        points: [
          'Integración contextual con la temática técnica',
          'Mención en ficha web, YouTube, Spotify y Apple Podcasts',
          'Código de seguimiento o UTM dedicado'
        ]
      },
      {
        name: 'Episodio Dedicado',
        tag: 'Conversación completa',
        desc: 'Un episodio técnico profundo junto a tu equipo de ingeniería explorando arquitectura, tooling o casos reales.',
        points: [
          'Entrevista técnica sin tono publicitario artificial',
          'Clips y difusión orgánica en comunidad Angular',
          'Presencia permanente en el archivo de angularidades.com'
        ]
      }
    ],
    audienceTitle: 'Audiencia técnica de alto impacto',
    audienceDesc:
      'Angularidades reúne a Google Developer Experts, maintainers de librerías, tech leads y equipos enterprise de Latinoamérica, España y Estados Unidos.',
    ctaTitle: 'Hablemos de tu próximo lanzamiento',
    ctaDesc:
      'Escríbeme con tus objetivos y fechas clave para armar una propuesta a medida para tu equipo.',
    ctaLinkedin: 'Conectar en LinkedIn'
  },
  about: {
    eyebrow: 'El podcast',
    title: 'Acerca de Angularidades',
    subtitle:
      'Un espacio abierto para conversar sin prisa sobre ingeniería frontend, arquitectura y comunidad Angular en español.',
    originEyebrow: 'El origen',
    originTitle: 'Cómo empezó todo',
    originBodyStart:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit, desde nuestro primer episodio del ',
    originBodyAfterLink:
      '. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
    hostTitle: 'Detrás del micrófono',
    hostRole: 'Principal Frontend Engineer, Google Developer Expert en Angular y ng-Champion',
    hostBio:
      'Ingeniero frontend con base en Miami Beach, especializado en arquitectura web moderna y optimización de rendimiento. Además de conducir Angularidades, es speaker internacional, mentor técnico y escritor de ciencia ficción.',
    hostWebsiteLabel: 'Sitio web personal',
    productionEyebrow: 'Detrás de escena',
    productionTitle: 'Cómo se produce',
    productionDesc:
      'Las herramientas de grabación, hardware y flujo editorial que sostienen cada episodio de Angularidades y este sitio.',
    productionItems: [
      { name: 'Riverside', role: 'Grabación remota en alta calidad y producción en línea.' },
      { name: 'Insta360', role: 'Cámara principal para captura de video en cada episodio.' },
      { name: 'Audio-Technica', role: 'Micrófono para una voz limpia y consistente.' },
      { name: 'Notion', role: 'Base de datos editorial, planificación e historial de invitados.' },
      {
        name: 'angularidades-cli',
        role: 'Gestión de contenido, estructuración en YouTube y publicación automatizada desde ',
        cliLinkLabel: 'la sección de CLI'
      }
    ]
  },
  footer: {
    tagline: 'Conversaciones alrededor de Angular',
    rights: 'Angularidades Podcast'
  },
  starfield: {
    staticLabel: 'Fondo estelar estático',
    reducedMotion: 'Movimiento reducido activo',
    batterySaver: 'Batería por debajo del 8%',
    dataSaver: 'Ahorro de datos activo',
    slowConnection: 'Conexión lenta detectada',
    igniteAction: 'Activar',
    dismissLabel: 'Cerrar aviso'
  }
};
