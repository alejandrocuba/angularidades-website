export interface TopicFilterContent {
  id: string;
  label: string;
  terms: readonly string[];
}

export interface HomeContent {
  heroTitle: string;
  heroSubtitle: string;
  topicFilters: readonly TopicFilterContent[];
}

export interface SponsorshipFormatContent {
  id: string;
  name: string;
  description: string;
  points: readonly string[];
  externalUrl?: string;
  ctaLabel?: string;
}

export interface SponsorshipContent {
  title: string;
  subtitle: string;
  formatsTitle: string;
  formTitlePrefix: string;
  formats: readonly SponsorshipFormatContent[];
}

export interface ProductionItemContent {
  name: string;
  role: string;
  href: string;
  affiliate: boolean;
}

export interface CliCommandContent {
  cmd: string;
  description: string;
}

export interface AboutOriginContent {
  title: string;
  p1: string;
  p2: string;
  storyImage: string;
  storyImageAlt: string;
  storyImageCaption: string;
}

export interface AboutTodayContent {
  title: string;
  p3: string;
  followUpdates: string;
  collaborateIntro: string;
  collaborateButton: string;
  collaborateFormTitle: string;
  collaborateFormPlaceholder: string;
}

export interface AboutProductionContent {
  title: string;
  description: string;
  affiliateNote: string;
  items: readonly ProductionItemContent[];
}

export interface AboutCliContent {
  title: string;
  subtitle: string;
  workflowBody: string;
  githubButtonLabel: string;
  commandsTitle: string;
  commands: readonly CliCommandContent[];
}

export interface AboutHostContent {
  title: string;
  name: string;
  website: string;
  websiteLabel: string;
  bio: string;
  image: string;
  imageAlt: string;
}

export interface AboutContent {
  title: string;
  subtitle: string;
  origin: AboutOriginContent;
  today: AboutTodayContent;
  production: AboutProductionContent;
  cli: AboutCliContent;
  host: AboutHostContent;
}

export type RichTextSegment =
  { kind: 'text'; text: string } | { kind: 'link'; label: string; href: string; external: boolean };
