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
    title: 'Angularidades CLI',
    subtitle:
      'La herramienta de línea de comandos que impulsa la planificación, postproducción y publicación de cada episodio de Angularidades.',
    installTitle: 'Instalación rápida',
    commandsTitle: 'Comandos principales',
    workflowTitle: 'Flujo de producción',
    workflowBody:
      'Todo comienza antes de grabar, generando el guion técnico en 0_planner/script.md a partir del perfil del invitado. Una vez terminada la entrevista, los subtítulos se dividen, se ajustan con vocabulario específico de Angular y se validan al 100%. Finalmente, un solo comando sincroniza los metadatos y la transcripción definitiva en español directamente con YouTube Data API v3.',
    viewOnGithub: 'Ver en GitHub',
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
    ]
  },
  sponsorship: {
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
    formatsHint: 'Selecciona un formato para abrir el formulario de contacto.',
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
    form: {
      titlePrefix: 'Solicitud para',
      changeFormat: 'Cambiar formato',
      nameLabel: 'Nombre / Empresa',
      namePlaceholder: 'Tu nombre o empresa',
      emailLabel: 'Correo electrónico',
      emailPlaceholder: 'nombre@empresa.com',
      messageLabel: 'Mensaje',
      messagePlaceholder: 'Cuéntame sobre tu producto, fechas estimadas y objetivos.',
      submitLabel: 'Enviar solicitud',
      requiredError: 'Este campo es obligatorio.',
      emailError: 'Introduce un correo electrónico válido.',
      successTitle: 'Mensaje preparado',
      successBody:
        'Gracias por tu interés. En cuanto se configure el endpoint de envío, este formulario entregará tu solicitud directamente por correo.'
    },
    audienceTitle: 'Audiencia técnica de alto impacto',
    audienceDesc:
      'Angularidades reúne a Google Developer Experts, maintainers de librerías, tech leads y equipos enterprise de Latinoamérica, España y Estados Unidos.',
    ctaTitle: '¿Tienes alguna otra pregunta?',
    ctaDesc:
      'Si necesitas más detalles sobre audiencia, fechas o propuestas a medida, contáctanos directamente por LinkedIn.',
    ctaLinkedin: 'Conectar en LinkedIn'
  },
  about: {
    title: 'Acerca de Angularidades',
    originTitle: 'Cómo empezó todo',
    originBodyStart:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit, desde nuestro primer episodio del ',
    originBodyAfterLink:
      '. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
    storyImagePlaceholder: 'Imagen de apoyo del podcast (próximamente)',
    hostTitle: 'Detrás del micrófono',
    hostBio:
      'Host de Angularidades e ingeniero frontend con base en Miami Beach, especializado en arquitectura web moderna y optimización de rendimiento. Es además speaker internacional, mentor técnico y escritor de ciencia ficción.',
    hostImagePlaceholder: 'Foto de Alejandro Cuba Ruiz',
    hostWebsiteLabel: 'alejandrocuba.com',
    productionTitle: 'Detrás de la escena',
    productionDesc:
      'Herramientas de grabación y flujo editorial utilizados en cada episodio de Angularidades.',
    productionItems: [
      {
        name: 'Riverside',
        role: 'Grabación remota en alta calidad y producción en línea.',
        href: 'https://riverside.fm/'
      },
      {
        name: 'Insta360 Link 2C',
        role: 'Cámara principal para captura de video en cada episodio.',
        href: 'https://www.insta360.com/product/insta360-link2'
      },
      {
        name: 'Audio-Technica ATR2500x',
        role: 'Micrófono para una voz limpia y consistente.',
        href: 'https://www.audio-technica.com/en-us/atr2500x-usb'
      },
      {
        name: 'Notion',
        role: 'Base de datos editorial, planificación e historial de invitados.',
        href: 'https://www.notion.so/'
      },
      {
        name: 'Angularidades CLI',
        role: 'Gestión de contenido, estructuración en YouTube y publicación automatizada.',
        route: 'cli'
      }
    ]
  },
  footer: {
    tagline: 'Conversaciones alrededor de Angular',
    rights: 'Angularidades Podcast'
  },
  starfield: {
    staticLabel: 'Fondo estelar estático',
    reducedMotion: 'Fondo de estrellas pausado por tu preferencia de movimiento',
    batterySaver: 'Fondo de estrellas pausado para ahorrar batería',
    dataSaver: 'Fondo de estrellas pausado por ahorro de datos',
    slowConnection: 'Fondo de estrellas pausado por conexión lenta',
    igniteAction: 'Activar',
    dismissLabel: 'Cerrar aviso'
  }
};
