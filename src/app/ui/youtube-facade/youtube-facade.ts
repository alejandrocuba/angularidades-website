import {
  afterNextRender,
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
  host: { class: 'block' },
  template: `
    <div class="youtube-facade">
      @if (isLoaded() && safeEmbedUrl(); as embedUrl) {
        <iframe
          #playerFrame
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
              class="h-full w-full object-cover transition-opacity duration-200"
              [class.opacity-0]="!isThumbReady()"
              [class.opacity-100]="isThumbReady()"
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
  private readonly hostRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly thumbImg = viewChild<ElementRef<HTMLImageElement>>('thumbImg');
  private readonly playerFrame = viewChild<ElementRef<HTMLIFrameElement>>('playerFrame');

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
  protected readonly isThumbReady = linkedSignal({
    source: this.videoId,
    computation: () => false
  });
  private readonly startSeconds = linkedSignal<string, number | null>({
    source: this.videoId,
    computation: () => null
  });

  protected readonly thumbnailUrl = computed(() => {
    const variant = THUMBNAIL_CASCADE[this.variantIndex()] ?? 'hqdefault';
    return buildYoutubeThumbnailUrl(this.videoId(), variant);
  });

  protected readonly safeEmbedUrl = computed<SafeResourceUrl | null>(() => {
    const base = buildYoutubeEmbedUrl(this.videoId());
    if (!base) return null;
    const start = this.startSeconds();
    const origin =
      typeof window !== 'undefined' && window.location?.origin
        ? `&origin=${encodeURIComponent(window.location.origin)}`
        : '';
    const startParam = start !== null ? `&start=${Math.max(0, Math.floor(start))}` : '';
    const url = `${base}&enablejsapi=1${origin}${startParam}`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  });

  constructor() {
    afterNextRender(() => {
      const img = this.thumbImg()?.nativeElement;
      if (!img?.complete) return;
      if (img.naturalWidth > 120) {
        this.isThumbReady.set(true);
      } else {
        this.advanceThumbnail();
      }
    });
  }

  seekTo(seconds: number): void {
    const safeSeconds = Math.max(0, Math.floor(seconds));
    const frameWindow = this.playerFrame()?.nativeElement.contentWindow;
    if (this.isLoaded() && frameWindow) {
      const targetOrigin = 'https://www.youtube-nocookie.com';
      frameWindow.postMessage(
        JSON.stringify({ event: 'command', func: 'seekTo', args: [safeSeconds, true] }),
        targetOrigin
      );
      frameWindow.postMessage(
        JSON.stringify({ event: 'command', func: 'playVideo', args: [] }),
        targetOrigin
      );
    } else {
      this.startSeconds.set(safeSeconds);
      this.isLoaded.set(true);
    }
    this.hostRef.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  protected activate(): void {
    this.isLoaded.set(true);
  }

  protected onThumbnailLoad(event: Event): void {
    const img = event.target as HTMLImageElement | null;
    if (!img) return;
    if (img.naturalWidth <= 120 && this.variantIndex() < THUMBNAIL_CASCADE.length - 1) {
      this.isThumbReady.set(false);
      this.advanceThumbnail();
      return;
    }
    this.isThumbReady.set(true);
  }

  protected advanceThumbnail(): void {
    if (this.variantIndex() >= THUMBNAIL_CASCADE.length - 1) {
      this.isThumbReady.set(true);
      return;
    }
    this.isThumbReady.set(false);
    this.variantIndex.update((i) => Math.min(i + 1, THUMBNAIL_CASCADE.length - 1));
  }
}
