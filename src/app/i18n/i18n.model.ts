export type Locale = 'es' | 'en';

export interface TranslationDictionary {
  meta: {
    siteName: string;
    tagline: string;
    homeTitle: string;
    homeDescription: string;
    cliTitle: string;
    cliDescription: string;
    sponsorshipTitle: string;
    sponsorshipDescription: string;
    aboutTitle: string;
    aboutDescription: string;
  };
  nav: {
    skipToContent: string;
    episodes: string;
    cli: string;
    sponsorship: string;
    about: string;
    menu: string;
    closeMenu: string;
    switchLanguage: string;
    primaryLabel: string;
  };
  archive: {
    heroTitle: string;
    heroSubtitle: string;
    searchLabel: string;
    searchPlaceholder: string;
    clearSearch: string;
    shuffle: string;
    shuffleTitle: string;
    watchEpisode: string;
    anotherRandom: string;
    closePopover: string;
    openEpisode: string;
    loadMore: string;
    scrollForMore: string;
    noResults: string;
    resetFilters: string;
    locationFilterPrefix: string;
    clearLocationFilter: string;
    allTopics: string;
    topicsLabel: string;
    guestsLabel: string;
  };
  globe: {
    title: string;
    subtitle: string;
    dragHint: string;
    emptyLocations: string;
    filterByLocation: string;
    closeCard: string;
    episodesCount: string;
    guestsTitle: string;
  };
  detail: {
    backToArchive: string;
    episodePrefix: string;
    recordedOn: string;
    publishedOn: string;
    guestsTitle: string;
    locationsTitle: string;
    watchOnYoutube: string;
    listenOnSpotify: string;
    listenOnApple: string;
    playVideoLabel: string;
    descriptionTitle: string;
    previousEpisode: string;
    nextEpisode: string;
    notFoundTitle: string;
    notFoundBody: string;
  };
  cli: {
    title: string;
    subtitle: string;
    installTitle: string;
    commandsTitle: string;
    workflowTitle: string;
    workflowBody: string;
    viewOnGithub: string;
    commands: {
      cmd: string;
      desc: string;
    }[];
  };
  sponsorship: {
    title: string;
    subtitle: string;
    metrics: {
      episodesLabel: string;
      viewsRange: string;
      viewsLabel: string;
      durationRange: string;
      durationLabel: string;
    };
    formatsTitle: string;
    formatsHint: string;
    formats: {
      name: string;
      tag: string;
      desc: string;
      points: string[];
    }[];
    form: {
      titlePrefix: string;
      changeFormat: string;
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      messageLabel: string;
      messagePlaceholder: string;
      submitLabel: string;
      requiredError: string;
      emailError: string;
      successTitle: string;
      successBody: string;
    };
    audienceTitle: string;
    audienceDesc: string;
    ctaTitle: string;
    ctaDesc: string;
    ctaLinkedin: string;
  };
  about: {
    title: string;
    originTitle: string;
    originBodyStart: string;
    originBodyAfterLink: string;
    storyImagePlaceholder: string;
    hostTitle: string;
    hostBio: string;
    hostImagePlaceholder: string;
    hostWebsiteLabel: string;
    productionTitle: string;
    productionDesc: string;
    productionItems: {
      name: string;
      role: string;
      href?: string;
      route?: 'cli';
    }[];
  };
  footer: {
    tagline: string;
    rights: string;
  };
  starfield: {
    staticLabel: string;
    reducedMotion: string;
    batterySaver: string;
    dataSaver: string;
    slowConnection: string;
    igniteAction: string;
    dismissLabel: string;
  };
}
