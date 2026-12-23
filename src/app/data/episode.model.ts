export interface EpisodeLocation {
  country: string;
  city?: string;
  lat: number;
  lng: number;
  inPerson?: boolean;
  event?: string;
  guests?: string[];
}

export interface Episode {
  number: number;
  slug: string;
  videoId: string;
  title: string;
  recordedAt?: string;
  publishedAt: string;
  durationSeconds?: number;
  youtubeUrl: string;
  spotifyUrl: string;
  guests: string[];
  locations: EpisodeLocation[];
  description: string;
  titleEn?: string;
  summaryEn?: string;
}

export interface EpisodesCatalog {
  episodes: Episode[];
}

export interface GlobeLocationCluster {
  key: string;
  country: string;
  city?: string;
  lat: number;
  lng: number;
  inPerson?: boolean;
  event?: string;
  guests: string[];
  episodes: Episode[];
}
