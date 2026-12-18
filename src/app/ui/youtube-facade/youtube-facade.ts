import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  signal
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { BrandIcon } from '../icons/brand-icons';

const VIDEO_ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/;

@Component({
  selector: 'app-youtube-facade',
  imports: [BrandIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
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
          <img
            [src]="thumbnailUrl()"
            (error)="onThumbnailError()"
            [alt]="title()"
            width="1280"
            height="720"
            fetchpriority="high"
            class="h-full w-full object-cover"
          />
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
  private readonly useFallbackThumb = signal<boolean>(false);

  protected readonly thumbnailUrl = computed(() => {
    const id = this.videoId();
    const variant = this.useFallbackThumb() ? 'hqdefault.jpg' : 'maxresdefault.jpg';
    return `https://i.ytimg.com/vi/${id}/${variant}`;
  });

  protected readonly safeEmbedUrl = computed<SafeResourceUrl | null>(() => {
    const id = this.videoId().trim();
    if (!VIDEO_ID_PATTERN.test(id)) return null;
    return this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`
    );
  });

  protected activate(): void {
    this.isLoaded.set(true);
  }

  protected onThumbnailError(): void {
    this.useFallbackThumb.set(true);
  }
}
