import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { RouteMeta } from '@analogjs/router';
import { buildYoutubeThumbnailUrl, getEpisodeBySlug } from '../../../data/episodes';
import { EpisodeDetailView } from '../../../features/episode-detail/episode-detail-view';
import { TRANSLATIONS_ES } from '../../../i18n/translations.es';

function resolveEpisodeMeta(route: ActivatedRouteSnapshot) {
  const slug = route.paramMap.get('slug') ?? '';
  const ep = getEpisodeBySlug(slug);
  if (!ep) {
    return {
      title: `${TRANSLATIONS_ES.detail.notFoundTitle} | Angularidades`,
      description: TRANSLATIONS_ES.detail.notFoundBody,
      url: `https://angularidades.com/es/episodios/${slug}`,
      image: 'https://angularidades.com/assets/brand/og-cover.jpg'
    };
  }
  const description = (ep.description || ep.title).slice(0, 160);
  return {
    title: `#${ep.slug} · ${ep.title} | Angularidades`,
    description,
    url: `https://angularidades.com/es/episodios/${ep.slug}`,
    image:
      buildYoutubeThumbnailUrl(ep.videoId, 'hqdefault') ??
      'https://angularidades.com/assets/brand/og-cover.jpg'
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
      { name: 'twitter:title', content: info.title },
      { name: 'twitter:description', content: info.description },
      { name: 'twitter:image', content: info.image }
    ];
  }
};

@Component({
  selector: 'app-es-episode-detail-page',
  imports: [EpisodeDetailView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-episode-detail-view [slug]="slug()" />`
})
export default class EsEpisodeDetailPage {
  readonly slug = input.required<string>();
}
