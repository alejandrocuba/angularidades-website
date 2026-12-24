import { TranslationDictionary } from './i18n.model';

export const TRANSLATIONS_EN: TranslationDictionary = {
  meta: {
    siteName: 'Angularidades',
    tagline: 'Conversations around Angular in Spanish',
    homeTitle: 'Angularidades | Episodes, Guests & Community World Map',
    homeDescription:
      'Podcast featuring Spanish-speaking guests bringing insights for Angular developers. Search episodes by topic, guest, or country.',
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
    heroTitle: 'A podcast on Angular, recorded in Spanish.',
    heroSubtitle:
      'Conversations with Spanish-speaking Google Developer Experts, frontend engineers, software architects, and community voices.',
    searchLabel: 'Search episodes, guests, or countries',
    searchPlaceholder: 'Search by topic, guest, or country...',
    clearSearch: 'Clear search',
    openEpisode: 'Open episode',
    loadMore: 'View more',
    scrollForMore: 'Scroll for more episodes',
    noResults: 'No episodes matched your current search.',
    resetFilters: 'Reset filters',
    locationFilterPrefix: 'Location:',
    clearLocationFilter: 'Clear location filter',
    allTopics: 'All',
    topicsLabel: 'Filter by topic',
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
    clusterLocationsLabel: 'locations:',
    guestsTitle: 'Guests from this location'
  },
  detail: {
    backToArchive: 'Back to archive',
    episodePrefix: 'Episode',
    recordedOn: 'Recorded on',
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
    title: 'Angularidades CLI',
    subtitle:
      'The command-line toolkit supporting planning, post-production, and publishing workflows for every Angularidades episode.',
    installTitle: 'Quick Setup',
    commandsTitle: 'Core Commands',
    workflowTitle: 'Production Pipeline',
    workflowBody:
      'Everything starts before recording, drafting the technical interview script in 0_planner/script.md from the guest profile. Once the session wraps, captions are chunked, refined for Angular terminology, and validated to 100%. Finally, a single command pushes the final metadata and Spanish transcript directly to YouTube Data API v3.',
    viewOnGithub: 'View on GitHub',
    commands: [
      {
        cmd: 'angularidades scaffold <episode>',
        desc: 'Creates the episode folder layout and fetches initial captions from YouTube.'
      },
      {
        cmd: 'angularidades doctor <episode>',
        desc: 'Runs connectivity, OAuth2 credential, and metadata alignment diagnostics.'
      },
      {
        cmd: 'angularidades publish <episode> --dry-run',
        desc: 'Previews the exact YouTube payload before pushing titles, notes, and transcripts.'
      },
      {
        cmd: 'angularidades completion',
        desc: 'Outputs dynamic Zsh tab-completion for commands, aliases, and episode folders.'
      }
    ]
  },
  sponsorship: {
    title: 'Sponsor Angularidades',
    subtitle:
      'Connect directly with senior frontend engineers, architects, and Spanish-speaking tech leads building with Angular every day.',
    metrics: {
      episodesLabel: 'Published episodes',
      viewsRange: '150-1.2K',
      viewsLabel: 'Avg. YouTube views per episode',
      durationRange: '45-60m',
      durationLabel: 'Avg. deep-dive length'
    },
    formatsTitle: 'Sponsorship Formats',
    formatsHint: 'Select a format to open the contact form.',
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
    form: {
      titlePrefix: 'Inquiry for',
      changeFormat: 'Change format',
      nameLabel: 'Name',
      namePlaceholder: 'Name or company',
      emailLabel: 'Email',
      emailPlaceholder: 'name@domain.com',
      messageLabel: 'Message',
      messagePlaceholder: 'Share your product, target dates, and campaign goals.',
      submitLabel: 'Send',
      sendingLabel: 'Sending...',
      requiredError: 'This field is required.',
      emailError: 'Enter a valid email address.',
      successTitle: 'Message sent',
      successBody:
        'Thank you for reaching out. We received your message and will get back to you shortly.',
      mailtoAction: 'Open email with my inquiry',
      turnstileError: 'Please complete the verification check before sending.',
      errorBodyStart: 'Could not send your inquiry. Please try again or ',
      errorBodyLinkLabel: 'reach out on LinkedIn',
      errorBodyEnd: '.'
    },
    audienceTitle: 'High-Signal Engineering Audience',
    audienceDesc:
      'Angularidades brings together Google Developer Experts, library authors, tech leads, and enterprise teams across Latin America, Spain, and the US.'
  },
  about: {
    title: 'About Angularidades',
    originTitle: 'How it started',
    originP1Start: 'In early 2023, while serving as a co-organizer of ',
    originMeetupLabel: 'Angular Community Meetup',
    originMeetupUrl: 'https://www.meetup.com/angularcommunity/',
    originP1End:
      ', Alejandro Cuba Ruiz created a crossword puzzle titled "Angularidades" as a backup activity for its events.',
    originP2:
      'In late July of that year, that name came to life as a podcast to fill an open space in the Spanish-speaking Angular community. In August, the first five episodes began airing, featuring the other Spanish-speaking organizers of Angular Community Meetup.',
    originTodayTitle: 'The show today',
    originP3:
      'Since then, the show has brought together dozens of leading voices in the Angular ecosystem from around the world. Some episodes have even been recorded in person at studios thanks to the support of Google and ng-conf, establishing the podcast as a dedicated space for voices around the Angular framework.',
    followUpdatesStart: 'To stay up to date with new episodes and updates, follow us on ',
    followYoutubeLabel: 'YouTube',
    followUpdatesMiddle: ', on your favorite podcast platform, and on our ',
    followLinkedinLabel: 'LinkedIn',
    followUpdatesEnd: ' page.',
    collaborateIntroStart: 'If you would like to',
    collaborateSponsorLink: 'support the podcast as a sponsor',
    collaborateIntroEnd: ', join an episode as a guest, or collaborate on the show, reach out:',
    collaborateButton: 'Send a message',
    collaborateFormTitle: 'Collaborate or join as a guest',
    collaborateFormPlaceholder:
      'Share your idea, proposed topic, or how you would like to collaborate with the podcast.',
    storyImageAlt:
      'White MIDI keyboard used to compose the original Angularidades intro and outro music in GarageBand',
    storyImageCaption:
      "Arturia KeyLab Essential 88 Alejandro used to compose the podcast's original intro and outro music in GarageBand.",
    hostTitle: 'Behind the mic',
    hostBio:
      'Host of Angularidades, Principal Frontend Engineer, and Google Developer Expert. Based in Miami Beach, he specializes in modern web architecture and web performance optimization.',
    hostImageAlt: 'Portrait of Alejandro Cuba Ruiz outdoors',
    hostWebsiteLabel: 'alejandrocuba.com',
    productionTitle: 'Behind the scenes',
    productionDesc: 'Recording tools and editorial workflow used in every Angularidades episode.',
    productionAffiliateNote:
      '* Affiliate link. Signing up through it supports the podcast at no extra cost to you.',
    productionItems: [
      {
        name: 'Riverside',
        role: 'High-quality remote recording and online production.',
        href: 'https://affiliate.riverside.com/7o7a3rl49o2z',
        affiliate: true
      },
      {
        name: 'Insta360 Link 2C',
        role: 'Camera for capturing video on remote and in-person episodes.',
        href: 'https://www.insta360.com/product/insta360-link2'
      },
      {
        name: 'Audio-Technica ATR2500x',
        role: 'Microphone with a compressor for clean vocals.',
        href: 'https://www.audio-technica.com/en-us/atr2500x-usb'
      },
      {
        name: 'Arturia KeyLab Essential 88',
        role: "MIDI keyboard used to compose the show's original intro and outro music in GarageBand.",
        href: 'https://www.arturia.com/products/hybrid-instruments/keylab-essential-88-mk3/overview'
      },
      {
        name: 'Notion',
        role: 'Planning, guest history, and shared pages with each episode structure for feedback before recording.',
        href: 'https://www.notion.so/'
      },
      {
        name: 'Angularidades CLI',
        role: 'Content management, YouTube structuring, and automated publishing.',
        route: 'cli'
      }
    ]
  },
  footer: {
    tagline: 'Conversations around the Angular framework',
    rights: 'Angularidades'
  },
  starfield: {
    staticLabel: 'Static Starfield',
    reducedMotion: 'Starfield paused to match your motion settings',
    batterySaver: 'Starfield paused to save battery',
    dataSaver: 'Starfield paused for data saver',
    slowConnection: 'Starfield paused on a slow connection',
    igniteAction: 'Enable',
    dismissLabel: 'Dismiss notice'
  }
};
