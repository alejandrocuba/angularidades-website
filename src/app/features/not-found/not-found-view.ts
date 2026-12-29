import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RouteMeta } from '@analogjs/router';
import { SeoHeadService } from '../../layout/seo-head';
import { BrandIcon } from '../../ui/icons/brand-icons';
import { PlatformActions } from '../../ui/platform-actions/platform-actions';

export const NOT_FOUND_TITLE = 'Página no encontrada | Angularidades';
export const NOT_FOUND_DESCRIPTION =
  'Esta página no existe en este sitio, pero puedes consultar cualquiera de los episodios en YouTube o en tu plataforma de podcast favorita.';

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
  imports: [RouterLink, BrandIcon, PlatformActions],
  host: { class: 'flex flex-1 flex-col' },
  template: `
    <section
      class="platform-actions-container my-auto mx-auto flex w-full max-w-2xl flex-col items-center py-10 text-center sm:py-12"
    >
      <h1
        class="m-0 text-4xl font-extrabold leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)] sm:text-5xl"
      >
        Página no encontrada
      </h1>
      <p
        class="mt-5 mb-0 max-w-[48ch] text-base leading-relaxed text-[var(--ink-secondary)] sm:text-[1.125rem]"
      >
        Esta página no existe en este sitio, pero puedes consultar cualquiera de los episodios en
        YouTube o en tu plataforma de podcast favorita.
      </p>

      <app-platform-actions listClass="mt-7 mb-0 justify-center" />

      <a
        routerLink="/"
        class="indicator-action mt-6 inline-flex min-h-11 items-center gap-2 px-1 text-base font-medium"
      >
        <app-icon name="arrow-left" [size]="16" />
        <span>Ir a la página principal</span>
      </a>
    </section>
  `
})
export class NotFoundView {
  private readonly seoHead = inject(SeoHeadService);

  constructor() {
    this.seoHead.setJsonLd(null);
    this.seoHead.clearCanonical();
    this.seoHead.setNoIndex(true);
  }
}
