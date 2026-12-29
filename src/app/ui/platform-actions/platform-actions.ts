import { Component, input } from '@angular/core';
import { PODCAST_LINKS } from '../../data/podcast-meta';
import { BrandIcon } from '../icons/brand-icons';

@Component({
  selector: 'app-platform-actions',
  imports: [BrandIcon],
  template: `
    <ul [class]="'platform-actions list-none p-0 ' + listClass()" role="list">
      <li>
        <a
          [href]="youtubeUrl()"
          target="_blank"
          rel="noopener noreferrer"
          class="btn-primary whitespace-nowrap"
        >
          <app-icon name="youtube" [size]="16" />
          <span>Ver en YouTube</span>
          <app-icon name="arrow-up-right" [size]="16" />
        </a>
      </li>
      <li>
        <a
          [href]="spotifyUrl()"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Spotify"
          class="btn-secondary whitespace-nowrap"
        >
          <app-icon name="spotify" [size]="16" />
          <span class="platform-btn-label">Spotify</span>
          <app-icon name="arrow-up-right" [size]="16" class="platform-btn-ext" />
        </a>
      </li>
      <li>
        <a
          [href]="appleUrl()"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Apple Podcasts"
          class="btn-secondary whitespace-nowrap"
        >
          <app-icon name="apple" [size]="16" />
          <span class="platform-btn-label">Apple Podcasts</span>
          <app-icon name="arrow-up-right" [size]="16" class="platform-btn-ext" />
        </a>
      </li>
    </ul>
  `
})
export class PlatformActions {
  readonly youtubeUrl = input<string>(PODCAST_LINKS.youtube);
  readonly spotifyUrl = input<string>(PODCAST_LINKS.spotify);
  readonly appleUrl = input<string>(PODCAST_LINKS.apple);
  readonly listClass = input<string>('');
}
