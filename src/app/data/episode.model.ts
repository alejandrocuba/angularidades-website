export interface EpisodeLocation {
  country: string;
  city?: string;
  lat: number;
  lng: number;
}

export interface Episode {
  number: number;
  slug: string;
  videoId: string;
  title: string;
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
  guests: string[];
  episodes: Episode[];
}
