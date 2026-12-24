import { Injectable, signal } from '@angular/core';

export type EpisodeTransitionSource = 'list' | 'popover';

/**
 * Tracks the single episode slug and list instance participating in a View
 * Transition so only the clicked row's thumbnail (never a duplicate row in
 * both the archive feed and the globe popover) gets a `view-transition-name`.
 */
@Injectable({ providedIn: 'root' })
export class EpisodeTransitionState {
  readonly activeSlug = signal<string | null>(null);
  readonly activeSource = signal<EpisodeTransitionSource | null>(null);

  activate(slug: string, source: EpisodeTransitionSource): void {
    this.activeSlug.set(slug);
    this.activeSource.set(source);
  }

  clear(): void {
    this.activeSlug.set(null);
    this.activeSource.set(null);
  }
}
