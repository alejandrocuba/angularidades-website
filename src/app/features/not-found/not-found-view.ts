import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RouteMeta } from '@analogjs/router';
import { PODCAST_LINKS } from '../../data/podcast-meta';
import { SeoHeadService } from '../../layout/seo-head';
import { BrandIcon } from '../../ui/icons/brand-icons';

export const NOT_FOUND_TITLE = 'Página no encontrada | Angularidades';
export const NOT_FOUND_DESCRIPTION =
  'Esta página no existe en este sitio, pero puedes consultar cualquiera de los episodios en la página principal, en YouTube o en tu plataforma de podcast favorita.';

export const NOT_FOUND_ROUTE_META: RouteMeta = {
  title: NOT_FOUND_TITLE,
  meta: [
    { name: 'description', content: NOT_FOUND_DESCRIPTION },
    { name: 'robots', content: 'noindex, nofollow' },
    { property: 'og:title', content: NOT_FOUND_TITLE },
    { property: 'og:description', content: NOT_FOUND_DESCRIPTION },
    { property: 'og:locale', content: 'es_ES' },
    { name: 'twitter:title', content: NOT_FOUND_TITLE },
    { name: 'twitter:description', content: NOT_FOUND_DESCRIPTION }
  ]
};

@Component({
  selector: 'app-not-found-view',
  imports: [RouterLink, BrandIcon],
  template: `
    <section
      class="platform-actions-container mx-auto flex w-full max-w-2xl flex-col items-center py-16 text-center sm:py-24"
    >
      <p
        class="m-0 text-sm font-bold uppercase tracking-[0.14em] text-[var(--brand-orange)] tabular-meta"
      >
        Error 404
      </p>
      <h1
        class="mt-3 mb-0 text-4xl font-extrabold leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)] sm:text-5xl"
      >
        Página no encontrada
      </h1>
      <p
        class="mt-5 mb-0 max-w-[48ch] text-base leading-relaxed text-[var(--ink-secondary)] sm:text-[1.125rem]"
      >
        Esta página no existe en este sitio, pero puedes consultar cualquiera de los episodios en la
        página principal, en YouTube o en tu plataforma de podcast favorita.
      </p>

      <ul class="platform-actions mt-7 mb-0 list-none justify-center p-0" role="list">
        <li>
          <a
            [href]="links.youtube"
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
            [href]="links.spotify"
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
            [href]="links.apple"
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

      <a
        routerLink="/"
        class="indicator-action mt-6 inline-flex min-h-11 items-center gap-2 px-1 text-base font-medium"
      >
        <app-icon name="arrow-left" [size]="16" />
        <span>Volver a la página principal</span>
      </a>
    </section>
  `
})
export class NotFoundView {
  private readonly seoHead = inject(SeoHeadService);
  protected readonly links = PODCAST_LINKS;

  constructor() {
    this.seoHead.setJsonLd(null);
    this.seoHead.clearCanonical();
    this.seoHead.setNoIndex(true);
  }
}
