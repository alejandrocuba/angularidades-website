import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { buildYoutubeEmbedUrl, buildYoutubeThumbnailUrl } from '../../data/episodes';
import { BrandIcon } from '../icons/brand-icons';

@Component({
  selector: 'app-youtube-facade',
  imports: [BrandIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <div class="youtube-facade">
      @if (isLoaded() && safeEmbedUrl(); as embedUrl) {
        <iframe
          [src]="embedUrl"
          [title]="title()"
          class="h-full w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
        ></iframe>
      } @else {
        <button
          type="button"
          class="youtube-facade-btn"
          [attr.aria-label]="playLabel()"
          (click)="activate()"
        >
          @if (thumbnailUrl(); as thumb) {
            <img
              [src]="thumb"
              (error)="onThumbnailError()"
              [alt]="title()"
              width="1280"
              height="720"
              fetchpriority="high"
              class="h-full w-full object-cover"
            />
          }
          <span class="youtube-facade-play" aria-hidden="true">
            <app-icon name="play" [size]="28" />
          </span>
        </button>
      }
    </div>
  `
})
export class YoutubeFacade {
  private readonly sanitizer = inject(DomSanitizer);

  readonly videoId = input.required<string>();
  readonly title = input.required<string>();
  readonly playLabel = input.required<string>();

  protected readonly isLoaded = linkedSignal({
    source: this.videoId,
    computation: () => false
  });
  private readonly useFallbackThumb = linkedSignal({
    source: this.videoId,
    computation: () => false
  });

  protected readonly thumbnailUrl = computed(() => {
    const variant = this.useFallbackThumb() ? 'hqdefault' : 'maxresdefault';
    return buildYoutubeThumbnailUrl(this.videoId(), variant);
  });

  protected readonly safeEmbedUrl = computed<SafeResourceUrl | null>(() => {
    const url = buildYoutubeEmbedUrl(this.videoId());
    return url ? this.sanitizer.bypassSecurityTrustResourceUrl(url) : null;
  });

  protected activate(): void {
    this.isLoaded.set(true);
  }

  protected onThumbnailError(): void {
    this.useFallbackThumb.set(true);
  }
}
