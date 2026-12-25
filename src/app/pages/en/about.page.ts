import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouteMeta } from '@analogjs/router';
import { AboutView } from '../../features/about/about-view';
import { TRANSLATIONS_EN } from '../../i18n/translations.en';

import { buildStaticRouteMeta } from '../../layout/seo-head';

export const routeMeta: RouteMeta = buildStaticRouteMeta(
  TRANSLATIONS_EN.meta.aboutTitle,
  TRANSLATIONS_EN.meta.aboutDescription,
  '/en/about'
);

@Component({
  selector: 'app-en-about-page',
  imports: [AboutView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-about-view />`
})
export default class EnAboutPage {}
