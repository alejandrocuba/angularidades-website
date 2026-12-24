import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
  viewChild
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { buildYoutubeEmbedUrl, buildYoutubeThumbnailUrl } from '../../data/episodes';
import { BrandIcon } from '../icons/brand-icons';

type ThumbnailVariant = 'maxresdefault' | 'sddefault' | 'hqdefault';
const THUMBNAIL_CASCADE: readonly ThumbnailVariant[] = ['maxresdefault', 'sddefault', 'hqdefault'];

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
              #thumbImg
              [src]="thumb"
              (load)="onThumbnailLoad($event)"
              (error)="advanceThumbnail()"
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
  private readonly thumbImg = viewChild<ElementRef<HTMLImageElement>>('thumbImg');

  readonly videoId = input.required<string>();
  readonly title = input.required<string>();
  readonly playLabel = input.required<string>();

  protected readonly isLoaded = linkedSignal({
    source: this.videoId,
    computation: () => false
  });
  private readonly variantIndex = linkedSignal({
    source: this.videoId,
    computation: () => 0
  });

  protected readonly thumbnailUrl = computed(() => {
    const variant = THUMBNAIL_CASCADE[this.variantIndex()] ?? 'hqdefault';
    return buildYoutubeThumbnailUrl(this.videoId(), variant);
  });

  protected readonly safeEmbedUrl = computed<SafeResourceUrl | null>(() => {
    const url = buildYoutubeEmbedUrl(this.videoId());
    return url ? this.sanitizer.bypassSecurityTrustResourceUrl(url) : null;
  });

  constructor() {
    afterNextRender(() => {
      const img = this.thumbImg()?.nativeElement;
      if (img?.complete && img.naturalWidth <= 120) {
        this.advanceThumbnail();
      }
    });
  }

  protected activate(): void {
    this.isLoaded.set(true);
  }

  protected onThumbnailLoad(event: Event): void {
    const img = event.target as HTMLImageElement | null;
    if (img && img.naturalWidth <= 120) {
      this.advanceThumbnail();
    }
  }

  protected advanceThumbnail(): void {
    this.variantIndex.update((i) => Math.min(i + 1, THUMBNAIL_CASCADE.length - 1));
  }
}
