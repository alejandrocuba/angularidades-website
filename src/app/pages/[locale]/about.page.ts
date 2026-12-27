import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouteMeta } from '@analogjs/router';
import { AboutView } from '../../features/about/about-view';
import { buildStaticRouteMeta } from '../../layout/seo-head';

export const routeMeta: RouteMeta = buildStaticRouteMeta(
  () => $localize`:@@metaAboutTitle:Acerca de | Angularidades Podcast`,
  () =>
    $localize`:@@metaAboutDescription:Historia de Angularidades, su creador Alejandro Cuba Ruiz y el stack técnico detrás del podcast.`,
  '/about'
);

@Component({
  selector: 'app-about-page',
  imports: [AboutView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-about-view />`
})
export default class AboutPage {}
