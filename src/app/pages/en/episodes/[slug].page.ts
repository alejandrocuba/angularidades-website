import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { RouteMeta } from '@analogjs/router';
import { buildYoutubeThumbnailUrl, getEpisodeBySlug } from '../../../data/episodes';
import { EpisodeDetailView } from '../../../features/episode-detail/episode-detail-view';
import { TRANSLATIONS_EN } from '../../../i18n/translations.en';

function resolveEpisodeMeta(route: ActivatedRouteSnapshot) {
  const slug = route.paramMap.get('slug') ?? '';
  const ep = getEpisodeBySlug(slug);
  if (!ep) {
    return {
      title: `${TRANSLATIONS_EN.detail.notFoundTitle} | Angularidades`,
      description: TRANSLATIONS_EN.detail.notFoundBody,
      url: `https://angularidades.com/en/episodes/${slug}`,
      image: 'https://angularidades.com/assets/brand/og-cover.jpg'
    };
  }
  const titleText = ep.titleEn || ep.title;
  const description = (ep.summaryEn || ep.description || titleText).slice(0, 160);
  return {
    title: `#${ep.slug} · ${titleText} | Angularidades`,
    description,
    url: `https://angularidades.com/en/episodes/${ep.slug}`,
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
  selector: 'app-en-episode-detail-page',
  imports: [EpisodeDetailView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-episode-detail-view [slug]="slug()" />`
})
export default class EnEpisodeDetailPage {
  readonly slug = input.required<string>();
}
