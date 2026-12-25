import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouteMeta } from '@analogjs/router';
import { AboutView } from '../features/about/about-view';
import { TRANSLATIONS_ES } from '../i18n/translations.es';

import { buildStaticRouteMeta } from '../layout/seo-head';

export const routeMeta: RouteMeta = buildStaticRouteMeta(
  TRANSLATIONS_ES.meta.aboutTitle,
  TRANSLATIONS_ES.meta.aboutDescription,
  '/acerca'
);

@Component({
  selector: 'app-es-about-page',
  imports: [AboutView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-about-view />`
})
export default class EsAboutPage {}
