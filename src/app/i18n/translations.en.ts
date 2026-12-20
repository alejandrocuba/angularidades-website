import { TranslationDictionary } from './i18n.model';

export const TRANSLATIONS_EN: TranslationDictionary = {
  meta: {
    siteName: 'Angularidades',
    tagline: 'Conversations around Angular in Spanish',
    homeTitle: 'Angularidades | Episodes, Guests & Community World Map',
    homeDescription:
      'Explore every episode of the Angularidades podcast. Search by topic, guest, or country on the interactive globe.',
    cliTitle: 'angularidades-cli | Podcast Production Automation',
    cliDescription:
      'Command-line toolkit powering planning, scaffolding, validation, and YouTube publishing for Angularidades.',
    sponsorshipTitle: 'Sponsorship | Angularidades Podcast',
    sponsorshipDescription:
      'Reach senior frontend engineers, architects, and Angular tech leads across the Spanish-speaking developer community.',
    aboutTitle: 'About | Angularidades Podcast',
    aboutDescription:
      'The story behind Angularidades, host Alejandro Cuba Ruiz, and the tech stack powering the show.'
  },
  nav: {
    skipToContent: 'Skip to main content',
    episodes: 'Episodes',
    cli: 'CLI',
    sponsorship: 'Sponsorship',
    about: 'About',
    menu: 'Menu',
    closeMenu: 'Close menu',
    switchLanguage: 'ES',
    primaryLabel: 'Primary navigation'
  },
  archive: {
    heroTitle: 'Episode Archive',
    heroSubtitle: 'Conversations around Angular in Spanish',
    searchLabel: 'Search episodes, guests, or countries',
    searchPlaceholder: 'Search by topic, number, guest, or country...',
    clearSearch: 'Clear search',
    shuffle: 'Shuffle',
    shuffleTitle: 'Random Episode',
    watchEpisode: 'Watch episode',
    anotherRandom: 'Another random',
    closePopover: 'Close',
    resultsCount: 'episodes',
    tabEpisodes: 'Episodes',
    tabGlobe: 'World Map',
    expandDescription: 'Show description',
    collapseDescription: 'Hide description',
    openEpisode: 'Open episode',
    loadMore: 'Load more episodes',
    noResults: 'No episodes matched your current search.',
    resetFilters: 'Reset filters',
    locationFilterPrefix: 'Location:',
    clearLocationFilter: 'Clear location filter',
    noDescription: 'Full notes available on the episode page.',
    guestsLabel: 'Guests:'
  },
  globe: {
    title: 'Global Community',
    subtitle: 'Tap an orange pin to inspect guests and filter episodes',
    dragHint: 'Drag to rotate',
    emptyLocations: 'No locations assigned yet in episodes.yaml.',
    filterByLocation: 'Filter episodes',
    closeCard: 'Close card',
    episodesCount: 'episodes',
    guestsTitle: 'Guests from this location'
  },
  detail: {
    backToArchive: 'Back to archive',
    episodePrefix: 'Episode',
    publishedOn: 'Published on',
    guestsTitle: 'Guests',
    locationsTitle: 'Location',
    watchOnYoutube: 'Watch on YouTube',
    listenOnSpotify: 'Listen on Spotify',
    listenOnApple: 'Apple Podcasts',
    playVideoLabel: 'Play episode video on YouTube',
    descriptionTitle: 'Episode Notes',
    previousEpisode: 'Previous episode',
    nextEpisode: 'Next episode',
    notFoundTitle: 'Episode not found',
    notFoundBody: 'The requested episode number does not exist in the current archive.'
  },
  cli: {
    eyebrow: 'Open Source Tooling',
    title: 'angularidades-cli',
    subtitle:
      'The command-line toolkit supporting planning, post-production, and publishing workflows for every Angularidades episode.',
    installTitle: 'Quick Setup',
    commandsTitle: 'Core Commands',
    workflowTitle: 'Production Pipeline',
    viewOnGithub: 'View repository on GitHub',
    commands: [
      {
        cmd: 'angularidades scaffold <episode>',
        desc: 'Creates the episode folder layout and fetches initial captions from YouTube.'
      },
      {
        cmd: 'angularidades doctor latest',
        desc: 'Runs connectivity, OAuth2 credential, and metadata alignment diagnostics.'
      },
      {
        cmd: 'angularidades publish latest --dry-run',
        desc: 'Previews the exact YouTube payload before pushing titles, notes, and transcripts.'
      },
      {
        cmd: 'angularidades completion',
        desc: 'Outputs dynamic Zsh tab-completion for commands, aliases, and episode folders.'
      }
    ],
    steps: [
      {
        title: '1. Guided Planning',
        desc: 'The Planner agent builds a technical interview script in 0_planner/script.md.'
      },
      {
        title: '2. Caption Alignment',
        desc: 'Transcripts are chunked, corrected for Angular terminology, and validated 100%.'
      },
      {
        title: '3. Synced Publishing',
        desc: 'One command pushes final metadata and Spanish captions via YouTube Data API v3.'
      }
    ]
  },
  sponsorship: {
    eyebrow: 'Partnerships',
    title: 'Sponsor Angularidades',
    subtitle:
      'Connect directly with senior frontend engineers, architects, and Spanish-speaking tech leads building with Angular every day.',
    metrics: {
      episodesLabel: 'Published episodes',
      guestsLabel: 'Community guests',
      countriesLabel: 'Countries reached'
    },
    formatsTitle: 'Sponsorship Formats',
    formats: [
      {
        name: 'Pre-Roll Mention',
        tag: '30 seconds at intro',
        desc: 'Direct host-read introduction right before the technical conversation begins.',
        points: [
          'Host-read delivery on YouTube and audio feeds',
          'Featured link in episode notes and YouTube description',
          'Great for launches, conferences, and dev tools'
        ]
      },
      {
        name: 'Mid-Roll Feature',
        tag: '60 to 90 seconds',
        desc: 'Focused mid-episode segment at peak listener retention explaining your real-world developer use case.',
        points: [
          'Contextual integration aligned with the technical topic',
          'Placement across web archive, YouTube, Spotify, and Apple',
          'Dedicated tracking link or UTM attribution'
        ]
      },
      {
        name: 'Dedicated Episode',
        tag: 'Full deep-dive',
        desc: 'An authentic engineering conversation with your team covering architecture, tooling, or production lessons.',
        points: [
          'Technical interview without artificial sales fluff',
          'Organic social clips across the Angular community',
          'Permanent archive presence on angularidades.com'
        ]
      }
    ],
    audienceTitle: 'High-Signal Engineering Audience',
    audienceDesc:
      'Angularidades brings together Google Developer Experts, library authors, tech leads, and enterprise teams across Latin America, Spain, and the US.',
    ctaTitle: 'Let us plan your next campaign',
    ctaDesc:
      'Reach out with your product goals and timeline so we can tailor the right format for your team.',
    ctaEmail: 'Send Email',
    ctaLinkedin: 'Connect on LinkedIn'
  },
  about: {
    eyebrow: 'Story & Stack',
    title: 'About Angularidades',
    subtitle:
      'An open space for unhurried conversations on frontend engineering, architecture, and the Spanish-speaking Angular community.',
    originTitle: 'How it started',
    originBody:
      'Angularidades began with a simple goal: to record honest conversations with the people shaping the Angular ecosystem in Spanish. From core contributors to engineers solving production challenges, every episode focuses on practical engineering judgment.',
    launchLabel: 'First episode published',
    hostTitle: 'The Host',
    hostRole: 'Principal Frontend Engineer & Google Developer Expert in Angular',
    hostBio:
      'Alejandro Cuba Ruiz connects global engineering communities through international talks, ADPList mentorship, technical writing, and Angularidades.',
    stackTitle: 'How this site is built',
    stackDesc:
      'A statically prerendered web app running over an interactive solar-orange starfield.',
    stackItems: [
      { name: 'AnalogJS + Angular', role: 'Bilingual static routes, Signals, and SSG' },
      { name: 'Angular CDK', role: 'Efficient infinite scrolling over the episode archive' },
      { name: 'Three.js', role: 'Interactive starfield with adaptive FPS and power governor' },
      { name: 'Tailwind CSS', role: 'Solar obsidian design system with WCAG AA contrast' },
      { name: 'angularidades-cli', role: 'Automated YouTube-to-YAML episode sync pipeline' }
    ],
    socialsTitle: 'Connect with Alejandro'
  },
  footer: {
    tagline: 'Conversations around Angular in Spanish.',
    rights: 'Angularidades Podcast'
  },
  starfield: {
    staticLabel: 'Static Starfield',
    reducedMotion: 'Reduced motion active',
    batterySaver: 'Battery below 8%',
    dataSaver: 'Data saver enabled',
    slowConnection: 'Slow connection detected',
    igniteAction: 'Ignite',
    dismissLabel: 'Dismiss notice'
  }
};
