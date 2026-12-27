import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { RouteMeta } from '@analogjs/router';
import { buildYoutubeThumbnailUrl, getEpisodeBySlug } from '../../../data/episodes';
import { EpisodeDetailView } from '../../../features/episode-detail/episode-detail-view';
import { localePath } from '../../../i18n/locale-routes';
import { resolveRouteLocale } from '../../../layout/seo-head';

function resolveEpisodeMeta(route: ActivatedRouteSnapshot) {
  const locale = resolveRouteLocale(route);
  const slug = route.paramMap.get('slug') ?? '';
  const ep = getEpisodeBySlug(slug);
  const ogLocale = locale === 'en' ? 'en_US' : 'es_ES';
  const ogAlternate = locale === 'en' ? 'es_ES' : 'en_US';

  if (!ep) {
    return {
      title: `${$localize`:@@detailNotFoundTitle:Episodio no encontrado`} | Angularidades`,
      description: $localize`:@@detailNotFoundBody:El número de episodio solicitado no existe en el archivo actual.`,
      url: `https://angularidades.com${localePath(`/episodes/${slug}`, locale)}`,
      image: 'https://angularidades.com/assets/brand/og-cover.jpg',
      ogLocale,
      ogAlternate
    };
  }

  const epTitle = locale === 'en' && ep.titleEn ? ep.titleEn : ep.title;
  const description = (ep.description || epTitle).slice(0, 160);
  return {
    title: `#${ep.slug} · ${epTitle} | Angularidades`,
    description,
    url: `https://angularidades.com${localePath(`/episodes/${ep.slug}`, locale)}`,
    image:
      buildYoutubeThumbnailUrl(ep.videoId, 'hqdefault') ??
      'https://angularidades.com/assets/brand/og-cover.jpg',
    ogLocale,
    ogAlternate
  };
}

export const routeMeta: RouteMeta = {
  title: (route) => resolveEpisodeMeta(route).title,
  meta: (route) => {
    const info = resolveEpisodeMeta(route);
    return [
      { name: 'description', content: info.description },
      { property: 'og:title', content: info.title },
      { property: 'og:description', content: info.description },
      { property: 'og:url', content: info.url },
      { property: 'og:image', content: info.image },
      { property: 'og:locale', content: info.ogLocale },
      { property: 'og:locale:alternate', content: info.ogAlternate },
      { name: 'twitter:title', content: info.title },
      { name: 'twitter:description', content: info.description },
      { name: 'twitter:image', content: info.image }
    ];
  }
};

@Component({
  selector: 'app-episode-detail-page',
  imports: [EpisodeDetailView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-episode-detail-view [slug]="slug()" />`
})
export default class EpisodeDetailPage {
  readonly slug = input.required<string>();
}
